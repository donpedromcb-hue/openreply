// Copy for the public email page (/e/<campaign id>), in the page's language.
export type EmailPageLang = "es" | "en";

export const EMAIL_PAGE_COPY: Record<
  EmailPageLang,
  {
    title: string;
    text: string;
    button: string;
    placeholder: string;
    invalid: string;
    privacy: string;
    unavailable: string;
  }
> = {
  es: {
    title: "¡Ya casi!",
    text: "Déjame tu email y te llevo directo al link.",
    button: "Ver el link",
    placeholder: "tu@email.com",
    invalid: "Revisa tu email, parece que falta algo.",
    privacy: "Solo te escribiré sobre yoga y respiración. Puedes darte de baja cuando quieras.",
    unavailable: "Este link ya no está disponible.",
  },
  en: {
    title: "Almost there!",
    text: "Leave your email and I'll take you straight to the link.",
    button: "Get the link",
    placeholder: "you@email.com",
    invalid: "Please check your email, something looks off.",
    privacy: "I'll only write to you about yoga and breathwork. Unsubscribe any time.",
    unavailable: "This link is no longer available.",
  },
};

export function pageLang(value: string | null | undefined): EmailPageLang {
  return value === "en" ? "en" : "es";
}

/** Only http(s) destinations are followed. */
export function safeDestination(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}
