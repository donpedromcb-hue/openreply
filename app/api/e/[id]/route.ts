import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db/client";
import { extractEmail, saveLead } from "@/lib/leads/email-gate";
import { safeDestination } from "@/lib/leads/email-page";

type Props = { params: Promise<{ id: string }> };

/** Email page submit: save the lead, then send the person to the link. */
export async function POST(request: NextRequest, { params }: Props) {
  const { id } = await params;
  const automation = await prisma.automation.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      workspaceId: true,
      instagramAccountId: true,
      keywords: true,
      emailPageEnabled: true,
      emailPageDestination: true,
      instagramAccount: { select: { username: true } },
    },
  });
  const destination = safeDestination(automation?.emailPageDestination);
  if (!automation || !automation.emailPageEnabled || !destination) {
    return NextResponse.redirect(new URL(`/e/${id}`, request.url), { status: 303 });
  }

  const form = await request.formData().catch(() => null);
  const raw = String(form?.get("email") ?? "").trim();
  const honeypot = String(form?.get("website") ?? "");
  const email = raw.length <= 254 ? extractEmail(raw) : null;

  if (honeypot) {
    return NextResponse.redirect(destination, { status: 303 });
  }
  if (!email || email !== raw.toLowerCase()) {
    return NextResponse.redirect(new URL(`/e/${id}?error=1`, request.url), { status: 303 });
  }

  try {
    await saveLead({
      workspaceId: automation.workspaceId,
      instagramAccountId: automation.instagramAccountId,
      // No Instagram user id on the web: one lead per email per account.
      igUserId: `email:${email}`,
      username: null,
      email,
      automationId: automation.id,
      automationName: automation.name,
      keyword: automation.keywords[0] ?? null,
      accountUsername: automation.instagramAccount.username,
    });
  } catch (error) {
    // Never block the person from their link because saving failed.
    console.error("[Email page] Failed to save lead:", error);
  }

  return NextResponse.redirect(destination, { status: 303 });
}
