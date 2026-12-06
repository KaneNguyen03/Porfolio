"use client";

import emailjs from "@emailjs/browser";
import { Send } from "lucide-react";
import { memo, useActionState, useCallback } from "react";
import { useFormStatus } from "react-dom";
import PageHeader from "../components/PageHeader";
import SEO from "../components/SEO";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { usePortfolioData } from "../data/portfolio";
import { useTranslation } from "../i18n/useTranslation";
import type { Strings } from "../i18n/strings";

type FormState = { status: "idle" | "success" | "error"; message: string };

const submitContactFormImpl = async (
  _prevState: FormState,
  formData: FormData,
  t: Strings["contact"],
  recipientEmail: string,
) => {
  const name = String(formData.get("name") ?? "");
  const email = String(formData.get("email") ?? "");
  const message = String(formData.get("message") ?? "");
  const subject = String(formData.get("subject") ?? "").trim() || `Portfolio inquiry from ${name}`;

  try {
    const serviceId = import.meta.env.VITE_SERVICE_ID;
    const templateId = import.meta.env.VITE_TEMPLATE_ID;
    const publicKey = import.meta.env.VITE_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      const params = new URLSearchParams({ subject, body: `${message}\n\n— ${name} <${email}>` });
      window.open(`mailto:${recipientEmail}?${params.toString()}`);
      return { status: "success" as const, message: t.successMailto };
    }

    await emailjs.send(serviceId, templateId, { from_name: name, from_email: email, subject, message }, publicKey);
    return { status: "success" as const, message: t.successSent };
  } catch {
    return { status: "error" as const, message: t.error };
  }
};

const SubmitButton = ({ t }: { t: Strings["contact"] }) => {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink px-6 text-sm font-medium text-paper hover:bg-accent-fill hover:text-[#121417] disabled:pointer-events-none disabled:opacity-50"
    >
      {pending ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-paper/40 border-t-paper" aria-hidden="true" /> : <Send size={16} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />}
      <span>{pending ? t.sending : t.sendMessage}</span>
    </button>
  );
};

const ContactPage = () => {
  const { personalInfo, references } = usePortfolioData();
  const { t } = useTranslation();
  const submitContactForm = useCallback(
    (prevState: FormState, formData: FormData) =>
      submitContactFormImpl(prevState, formData, t.contact, personalInfo.email),
    [t.contact, personalInfo.email],
  );
  const [formState, formAction] = useActionState<FormState, FormData>(submitContactForm, { status: "idle", message: "" });

  const contactRows = [
    { label: t.contact.emailLabel, info: personalInfo.email, href: `mailto:${personalInfo.email}` },
    { label: t.contact.phoneLabel, info: personalInfo.phone, href: `tel:${personalInfo.phone.replace(/\s+/g, "")}` },
    { label: t.contact.locationLabel, info: personalInfo.location },
  ];

  return (
    <div className="pb-24 pt-14 sm:pt-20">
      <SEO title={t.seo.pages.contact.title} description={t.seo.pages.contact.description} />

      <div className="container-width">
        <PageHeader eyebrow={t.contact.eyebrow} title={t.contact.title} subtitle={t.contact.subtitle} />

        <div className="grid gap-14 lg:grid-cols-12">
          <form action={formAction} className="space-y-6 self-start rounded-2xl border border-line bg-paper-2 p-6 sm:p-8 lg:col-span-7">
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2.5">
                <Label htmlFor="name">{t.contact.formName}</Label>
                <Input id="name" name="name" autoComplete="name" placeholder={t.contact.formNamePlaceholder} required />
              </div>
              <div className="space-y-2.5">
                <Label htmlFor="email">{t.contact.formEmail}</Label>
                <Input id="email" name="email" type="email" autoComplete="email" placeholder="email@example.com" required />
              </div>
            </div>
            <div className="space-y-2.5">
              <Label htmlFor="subject">{t.common.subject}</Label>
              <Input id="subject" name="subject" placeholder={t.common.subject} />
            </div>
            <div className="space-y-2.5">
              <Label htmlFor="message">{t.contact.formMessage}</Label>
              <Textarea id="message" name="message" placeholder={t.contact.formMessagePlaceholder} required className="min-h-36" />
            </div>
            <SubmitButton t={t.contact} />
            <p aria-live="polite" className="min-h-6 text-center text-sm">
              {formState.status === "success" && <span className="text-pass">{formState.message}</span>}
              {formState.status === "error" && <span className="text-fail">{formState.message}</span>}
            </p>
          </form>

          <div className="space-y-14 lg:col-span-5">
            <section aria-labelledby="contact-info-title">
              <h2 id="contact-info-title" className="eyebrow border-t border-line pt-4">{t.contact.contactInfoHeading}</h2>
              <dl className="mt-4">
                {contactRows.map((row) => (
                  <div key={row.label} className="border-b border-line py-4">
                    <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint">{row.label}</dt>
                    <dd className="display mt-1 break-words text-xl">
                      {row.href ? <a href={row.href} className="link-underline">{row.info}</a> : row.info}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            <section aria-labelledby="references-title">
              <h2 id="references-title" className="eyebrow border-t border-line pt-4">{t.contact.referencesHeading}</h2>
              <ul className="mt-4">
                {references.map((ref) => (
                  <li key={ref.email} className="border-b border-line py-4">
                    <p className="display text-xl">{ref.name}</p>
                    <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{ref.position}</p>
                    <a href={`mailto:${ref.email}`} className="link-underline mt-2 inline-block break-all text-sm text-accent">
                      {ref.email}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(ContactPage);
