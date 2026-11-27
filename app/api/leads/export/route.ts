import { NextResponse } from "next/server";
import { getCurrentWorkspaceId } from "@/lib/auth";
import { prisma } from "@/lib/db/client";

export const dynamic = "force-dynamic";

function csvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const text = value instanceof Date ? value.toISOString() : String(value);
  // Neutralize spreadsheet formulas and quote every cell.
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
}

/** Download every email collected by email-gated campaigns as CSV. */
export async function GET() {
  const workspaceId = await getCurrentWorkspaceId();
  if (!workspaceId) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const [leads, accounts] = await Promise.all([
    prisma.lead.findMany({ where: { workspaceId }, orderBy: { createdAt: "desc" } }),
    prisma.instagramAccount.findMany({
      where: { workspaceId },
      select: { id: true, username: true },
    }),
  ]);
  const accountName = new Map(accounts.map((a) => [a.id, a.username]));

  const header = [
    "email",
    "instagram_user",
    "account",
    "campaign",
    "keyword",
    "collected_at",
    "ghl_synced_at",
    "ghl_error",
  ];
  const rows = leads.map((lead) =>
    [
      lead.email,
      lead.username,
      accountName.get(lead.instagramAccountId) ?? "",
      lead.automationName,
      lead.keyword,
      lead.createdAt,
      lead.syncedAt,
      lead.syncError,
    ]
      .map(csvCell)
      .join(",")
  );
  const csv = [header.join(","), ...rows].join("\n") + "\n";

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
