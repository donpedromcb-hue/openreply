import type { Metadata } from "next";
import Link from "next/link";
import LegalShell from "@/components/legal-shell";

const CONTACT_EMAIL = "donpedromcb@gmail.com";

export const metadata: Metadata = {
  title: "Privacy Policy - OpenReply",
  description:
    "What data OpenReply collects when you comment on an Instagram post, leave your email, or connect an Instagram account, how it is used, and how to have it deleted.",
};

function Contact() {
  return (
    <a className="underline" href={`mailto:${CONTACT_EMAIL}`}>
      {CONTACT_EMAIL}
    </a>
  );
}

export default function PrivacyPage() {
  return (
    <LegalShell
      title="Privacy Policy"
      description="OpenReply sends an automatic Instagram reply to people who comment a keyword on posts by @yogadetox_school and @pressbreathe. This page explains what data that involves and what we do with it."
      updatedAt="December 11, 2026"
    >
      <section>
        <h2 className="text-xl font-bold text-white">Who Runs OpenReply</h2>
        <p className="mt-3">
          This instance of OpenReply is run by Pedro Carrillo, the creator
          behind the Instagram accounts @yogadetox_school (Yoga Detox) and
          @pressbreathe (Press &amp; Breathe). Pedro is responsible for the data
          described here. Contact: <Contact />.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-white">Data We Collect</h2>
        <p className="mt-3">
          <strong>If you comment on one of our posts or reels.</strong>{" "}
          Meta sends us the comment through the official Instagram API. We
          store your Instagram user ID, your username, the comment text, the
          keyword it matched, and whether our reply was delivered.
        </p>
        <p className="mt-3">
          <strong>If you leave your email.</strong>{" "}
          Some replies link to a short page that asks for your email before
          showing the resource you asked for. We store that email together with
          the campaign it came from and, when available, your Instagram user ID
          and username.
        </p>
        <p className="mt-3">
          <strong>If you open a link we sent.</strong>{" "}
          We count the click with a one-way hash of your IP address, a hashed
          recipient token, your browser&apos;s user agent, and the referring
          page. We do not store your raw IP address. Our website also uses
          Vercel Web Analytics, which counts page views without cookies.
        </p>
        <p className="mt-3">
          <strong>If you connect an Instagram account to OpenReply.</strong>{" "}
          We store the email you sign in with, the connected account&apos;s ID
          and username, an access token encrypted at rest (AES-256-GCM), your
          campaign settings, and delivery logs.
        </p>
        <p className="mt-3">
          We never ask for Instagram passwords, never scrape Instagram, and
          never use browser automation. We only receive data Meta sends us
          about comments on the connected accounts&apos; own posts and reels.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-white">How We Use It</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>
            To send you the private reply, link, or resource you asked for by
            commenting, and to avoid sending you the same reply twice.
          </li>
          <li>
            If you left your email: to send you the resource and occasional
            emails about yoga and breathwork from Yoga Detox or Press &amp;
            Breathe. Every email has an unsubscribe link.
          </li>
          <li>
            To count how many people a campaign reached and how many opened its
            link.
          </li>
          <li>To troubleshoot failures and protect the service from abuse.</li>
        </ul>
        <p className="mt-3">
          We do not sell your data, share it with advertisers, or use data
          received from Meta for advertising or any purpose other than running
          the replies described here.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-white">Who Processes It</h2>
        <p className="mt-3">
          We use a small number of service providers, only to run OpenReply:
          Vercel and Railway (website hosting, analytics, background worker,
          database, and queue), Resend (sign-in emails), and GoHighLevel (our
          email list, which receives the emails people leave on our pages).
          Meta processes the comments and messages themselves under its own
          privacy policy.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-white">How Long We Keep It</h2>
        <p className="mt-3">
          Comment and delivery records and link clicks are kept while the
          campaign they belong to exists, and are deleted with it. Emails stay
          on our list until you unsubscribe or ask us to delete them.
          Disconnecting an Instagram account in Settings deletes its access
          token immediately and stops all its campaigns.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-white">Your Choices And Rights</h2>
        <p className="mt-3">
          You can ask to see, correct, or delete the data we hold about you at
          any time by writing to <Contact />. Include your Instagram username
          and, if you left one, your email. We answer within 30 days. To stop
          our emails, use the unsubscribe link in any of them. See also the{" "}
          <Link className="underline" href="/data-deletion">
            Data Deletion
          </Link>{" "}
          page.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-white">Children</h2>
        <p className="mt-3">
          OpenReply is not directed at children under 16, and we do not
          knowingly collect their data. If you believe a child has given us
          their email, write to <Contact /> and we will delete it.
        </p>
      </section>

      <section>
        <h2 className="text-xl font-bold text-white">Changes</h2>
        <p className="mt-3">
          If we change this policy, we will update the date at the top of this
          page.
        </p>
      </section>

      <section lang="es">
        <h2 className="text-xl font-bold text-white">Resumen en español</h2>
        <p className="mt-3">
          Si comentas una palabra clave en una publicación de @yogadetox_school
          o @pressbreathe, recibimos tu comentario a través de la API oficial de
          Instagram y te enviamos por mensaje privado lo que pediste. Guardamos
          tu usuario de Instagram, el comentario y si el mensaje se entregó. Si
          nos dejas tu email, lo usamos para enviarte el recurso y algún correo
          sobre yoga y respiración; puedes darte de baja en cualquier momento.
          No vendemos tus datos ni los usamos para publicidad. Para ver, corregir
          o borrar tus datos, escribe a <Contact />.
        </p>
      </section>
    </LegalShell>
  );
}
