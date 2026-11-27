import type { Metadata } from "next";
import { prisma } from "@/lib/db/client";
import { EMAIL_PAGE_COPY, pageLang, safeDestination } from "@/lib/leads/email-page";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Yoga Detox",
  robots: { index: false, follow: false },
};

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
};

export default async function EmailPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { error } = await searchParams;
  const automation = await prisma.automation.findUnique({
    where: { id },
    select: {
      emailPageEnabled: true,
      emailPageLang: true,
      emailPageTitle: true,
      emailPageText: true,
      emailPageButton: true,
      emailPageDestination: true,
      instagramAccount: { select: { username: true } },
    },
  });
  const lang = pageLang(automation?.emailPageLang);
  const copy = EMAIL_PAGE_COPY[lang];
  const available =
    automation?.emailPageEnabled && safeDestination(automation.emailPageDestination);

  return (
    <main
      lang={lang}
      style={{
        minHeight: "100dvh",
        margin: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px 16px",
        background: "linear-gradient(160deg, #f6f1ea 0%, #e8efe9 100%)",
        color: "#2b2a28",
        fontFamily:
          "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 420,
          background: "#fffdf9",
          borderRadius: 20,
          padding: "32px 24px",
          boxShadow: "0 10px 40px rgba(60, 50, 30, 0.10)",
          textAlign: "center",
        }}
      >
        {automation?.instagramAccount?.username && (
          <p style={{ margin: "0 0 16px", fontSize: 13, letterSpacing: 0.4, color: "#7a7468" }}>
            @{automation.instagramAccount.username}
          </p>
        )}
        {available ? (
          <>
            <h1 style={{ margin: "0 0 10px", fontSize: 26, lineHeight: 1.2, fontWeight: 700 }}>
              {automation.emailPageTitle || copy.title}
            </h1>
            <p style={{ margin: "0 0 24px", fontSize: 16, lineHeight: 1.5, color: "#55514a" }}>
              {automation.emailPageText || copy.text}
            </p>
            <form method="post" action={`/api/e/${id}`} style={{ display: "grid", gap: 12 }}>
              <input
                type="email"
                name="email"
                required
                autoComplete="email"
                inputMode="email"
                placeholder={copy.placeholder}
                aria-label="Email"
                style={{
                  width: "100%",
                  boxSizing: "border-box",
                  padding: "14px 16px",
                  fontSize: 17,
                  borderRadius: 12,
                  border: error ? "1.5px solid #c0533a" : "1.5px solid #d9d2c5",
                  background: "#fff",
                  color: "#2b2a28",
                  outline: "none",
                }}
              />
              {/* Left empty by people; bots that fill every field are ignored. */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                style={{ position: "absolute", left: -10000, width: 1, height: 1, opacity: 0 }}
              />
              {error && (
                <p role="alert" style={{ margin: 0, fontSize: 14, color: "#c0533a" }}>
                  {copy.invalid}
                </p>
              )}
              <button
                type="submit"
                style={{
                  padding: "15px 16px",
                  fontSize: 17,
                  fontWeight: 600,
                  borderRadius: 12,
                  border: "none",
                  background: "#3f6b55",
                  color: "#fff",
                  cursor: "pointer",
                }}
              >
                {automation.emailPageButton || copy.button}
              </button>
            </form>
            <p style={{ margin: "18px 0 0", fontSize: 12, lineHeight: 1.5, color: "#8a8478" }}>
              {copy.privacy}
            </p>
          </>
        ) : (
          <p style={{ margin: 0, fontSize: 16 }}>{copy.unavailable}</p>
        )}
      </div>
    </main>
  );
}
