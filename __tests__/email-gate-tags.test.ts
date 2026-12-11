import { describe, it, expect, vi, afterEach } from "vitest";

vi.mock("@/lib/db/client", () => ({ prisma: {} }));

import { ghlTags, leadLanguage } from "../lib/leads/email-gate";

const base = {
  workspaceId: "w",
  instagramAccountId: "a",
  igUserId: "u",
  username: null,
  email: "x@example.com",
  automationId: null,
  automationName: "LM SLEEP",
  keyword: "sleep",
  accountUsername: "pressbreathe",
};

afterEach(() => {
  delete process.env.GHL_LANGUAGE_BY_ACCOUNT;
});

describe("GoHighLevel tags", () => {
  it("tags English and Spanish accounts with their language", () => {
    expect(ghlTags(base)).toEqual([
      "instagram-dm",
      "lang-en",
      "ig-pressbreathe",
      "keyword-sleep",
      "campaign-lm-sleep",
    ]);
    expect(ghlTags({ ...base, accountUsername: "yogadetox_school" })).toContain("lang-es");
  });

  it("leaves the language tag out for unknown accounts", () => {
    expect(ghlTags({ ...base, accountUsername: "someone_else" })).not.toContainEqual(
      expect.stringMatching(/^lang-/)
    );
    expect(leadLanguage(null)).toBeNull();
  });

  it("lets GHL_LANGUAGE_BY_ACCOUNT override and extend the defaults", () => {
    process.env.GHL_LANGUAGE_BY_ACCOUNT = "PressBreathe:es, newacct:pt";
    expect(leadLanguage("pressbreathe")).toBe("es");
    expect(leadLanguage("newacct")).toBe("pt");
    expect(leadLanguage("yogadetox_school")).toBe("es");
  });
});
