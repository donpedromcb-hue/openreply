import { prisma } from "@/lib/db/client";

// Email capture for campaigns with `emailGateEnabled`: the first DM asks for an
// email, and the link only goes out once the person replies with a valid one.

export const DEFAULT_EMAIL_PROMPT =
  "Reply with your email and I'll send you the link right away 🙏";
export const DEFAULT_EMAIL_RETRY =
  "Hmm, that doesn't look like an email 🤔 Could you send it again? (e.g. name@gmail.com)";

// How long a request for an email stays open. Instagram only lets the account
// message someone for 24 hours after their last message, but a reply reopens
// that window, so a late reply can still be answered.
export const EMAIL_REQUEST_TTL_MS = 7 * 24 * 60 * 60 * 1000;
// Times the "that doesn't look like an email" reply is sent per request.
export const MAX_EMAIL_RETRIES = 2;

const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9-]+(?:\.[A-Z0-9-]+)*\.[A-Z]{2,}/i;

/** The first email address in a message, lowercased, or null. */
export function extractEmail(text: string): string | null {
  const match = text.match(EMAIL_PATTERN);
  if (!match) return null;
  const email = match[0].toLowerCase().replace(/\.+$/, "");
  return email.length <= 254 ? email : null;
}

/** Whether this person already gave an email to this connected account. */
export async function hasLead(
  instagramAccountId: string,
  igUserId: string
): Promise<boolean> {
  const lead = await prisma.lead.findUnique({
    where: { instagramAccountId_igUserId: { instagramAccountId, igUserId } },
    select: { id: true },
  });
  return Boolean(lead);
}

/** Remember that a campaign asked this person for their email. */
export async function openEmailRequest({
  workspaceId,
  instagramAccountId,
  automationId,
  igUserId,
  keyword,
}: {
  workspaceId: string;
  instagramAccountId: string;
  automationId: string;
  igUserId: string;
  keyword: string | null;
}): Promise<void> {
  await prisma.emailRequest.upsert({
    where: { automationId_igUserId: { automationId, igUserId } },
    create: { workspaceId, instagramAccountId, automationId, igUserId, keyword },
    update: { keyword, retries: 0, fulfilledAt: null, createdAt: new Date() },
  });
}

export type LeadInput = {
  workspaceId: string;
  instagramAccountId: string;
  igUserId: string;
  username: string | null;
  email: string;
  automationId: string | null;
  automationName: string | null;
  keyword: string | null;
  accountUsername: string | null;
};

/** Save (or update) the lead, then copy it to GoHighLevel when configured. */
export async function saveLead(input: LeadInput): Promise<void> {
  const data = {
    username: input.username,
    email: input.email,
    automationId: input.automationId,
    automationName: input.automationName,
    keyword: input.keyword,
  };
  const lead = await prisma.lead.upsert({
    where: {
      instagramAccountId_igUserId: {
        instagramAccountId: input.instagramAccountId,
        igUserId: input.igUserId,
      },
    },
    create: {
      workspaceId: input.workspaceId,
      instagramAccountId: input.instagramAccountId,
      igUserId: input.igUserId,
      ...data,
    },
    update: data,
  });

  try {
    const contactId = await syncLeadToGhl(input);
    if (contactId === undefined) return; // GHL not configured
    await prisma.lead.update({
      where: { id: lead.id },
      data: { ghlContactId: contactId, syncedAt: new Date(), syncError: null },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[Leads] GoHighLevel sync failed:", message);
    await prisma.lead
      .update({ where: { id: lead.id }, data: { syncError: message.slice(0, 500) } })
      .catch(() => {});
  }
}

function tagSlug(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// Newsletter language per connected Instagram account, sent to GoHighLevel as a
// `lang-<code>` tag so English and Spanish leads get the right newsletter.
// GHL_LANGUAGE_BY_ACCOUNT ("account:en,other:es") overrides these defaults.
const DEFAULT_LANGUAGE_BY_ACCOUNT: Record<string, string> = {
  pressbreathe: "en",
  yogadetox_school: "es",
};

/** The newsletter language for a connected account, or null when unknown. */
export function leadLanguage(accountUsername: string | null): string | null {
  if (!accountUsername) return null;
  const map = { ...DEFAULT_LANGUAGE_BY_ACCOUNT };
  for (const pair of (process.env.GHL_LANGUAGE_BY_ACCOUNT ?? "").split(",")) {
    const [account, lang] = pair.split(":").map((part) => part?.trim().toLowerCase());
    if (account && lang) map[account] = lang;
  }
  return map[accountUsername.toLowerCase()] ?? null;
}

/** The tags a lead gets in GoHighLevel. */
export function ghlTags(input: LeadInput): string[] {
  const lang = leadLanguage(input.accountUsername);
  return [
    "instagram-dm",
    lang ? `lang-${tagSlug(lang)}` : null,
    input.accountUsername ? `ig-${tagSlug(input.accountUsername)}` : null,
    input.keyword ? `keyword-${tagSlug(input.keyword)}` : null,
    input.automationName ? `campaign-${tagSlug(input.automationName)}` : null,
  ].filter((tag): tag is string => Boolean(tag));
}

/**
 * Create or update the contact in GoHighLevel (API v2, private integration
 * token). Returns undefined when GHL_API_TOKEN / GHL_LOCATION_ID are not set.
 */
async function syncLeadToGhl(input: LeadInput): Promise<string | null | undefined> {
  const token = process.env.GHL_API_TOKEN?.trim();
  const locationId = process.env.GHL_LOCATION_ID?.trim();
  if (!token || !locationId) return undefined;

  const tags = ghlTags(input);

  const response = await fetch(
    "https://services.leadconnectorhq.com/contacts/upsert",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Version: "2021-07-28",
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        locationId,
        email: input.email,
        ...(input.username ? { firstName: input.username } : {}),
        source: "Instagram DM (OpenReply)",
        tags,
      }),
      signal: AbortSignal.timeout(15_000),
    }
  );
  const body = (await response.json().catch(() => null)) as
    | { contact?: { id?: string }; message?: string | string[] }
    | null;
  if (!response.ok) {
    const detail = Array.isArray(body?.message) ? body?.message.join("; ") : body?.message;
    throw new Error(`GHL ${response.status}: ${detail ?? response.statusText}`);
  }
  const contactId = body?.contact?.id ?? null;
  // Upsert may replace the contact's tags; add them explicitly so a person who
  // came in through several campaigns keeps every tag.
  if (contactId && tags.length > 0) {
    await fetch(
      `https://services.leadconnectorhq.com/contacts/${encodeURIComponent(contactId)}/tags`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Version: "2021-07-28",
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ tags }),
        signal: AbortSignal.timeout(15_000),
      }
    ).catch(() => {});
  }
  return contactId;
}
