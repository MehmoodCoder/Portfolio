import { useState } from "react";
import { Check, Copy, Loader2, Send, ShieldCheck } from "lucide-react";
import { publicApi, extractApiError } from "../services/api.js";
import { SOCIAL_LINKS } from "../config/site.js";
import { GmailIcon, SocialIcon, WhatsAppIcon } from "../Components/common/BrandIcons.jsx";
import GlassCard from "../Components/common/GlassCard.jsx";
import { validateContactForm } from "../utils/format.js";

const CONTACT_EMAIL = "mehmood.mh56@gmail.com";
const WHATSAPP_DISPLAY = "0333-4095340";
const WHATSAPP_URL = "https://wa.me/923334095340";

const INITIAL_FORM = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

function Contact() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [copiedKey, setCopiedKey] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (submitError) setSubmitError("");
    if (submitted) setSubmitted(false);
  };

  const handleCopy = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(""), 2000);
    } catch {
      setCopiedKey("");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const errors = validateContactForm(formData);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setSubmitting(true);
    setSubmitError("");
    setSubmitted(false);

    try {
      await publicApi.submitContact({
        name: formData.name.trim(),
        email: formData.email.trim(),
        subject: formData.subject.trim(),
        message: formData.message.trim(),
      });
      setSubmitted(true);
      setFormData(INITIAL_FORM);
      setFieldErrors({});
    } catch (err) {
      setSubmitError(
        extractApiError(err, "Unable to send your message right now. Please try again.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (hasError) =>
    `w-full rounded-xl border bg-[#080d1d]/80 px-4 py-3 text-sm text-[#f8fafc] outline-none transition-colors placeholder:text-[#64748b] ${
      hasError
        ? "border-rose-400/60 focus:border-rose-400"
        : "border-white/10 focus:border-cyan-400/55"
    }`;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-cyan-300">
          Contact
        </p>
        <h1 className="mt-1 font-display text-3xl font-bold text-[#f8fafc] sm:text-4xl">
          Let&apos;s build something remarkable
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-[#94a3b8] sm:text-base">
          Send a message directly through the form below or reach out on WhatsApp, Gmail, and social channels.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <GlassCard className="flex flex-col justify-between gap-6 p-6 sm:p-8">
          <div className="space-y-4">
            <h2 className="font-display text-xl font-semibold text-[#f8fafc]">
              Direct Contact
            </h2>

            {/* WhatsApp row matching Gmail pattern */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#080d1d]/70 p-2 transition-colors hover:border-[#25D366]/40">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-w-0 items-center gap-3 text-sm font-medium text-[#f8fafc] transition-colors hover:text-[#25D366]"
              >
                  <WhatsAppIcon className="h-5 w-9 text-[#25D366]" />
                <span className="break-all">{WHATSAPP_DISPLAY}</span>
              </a>
              <button
                type="button"
                onClick={() => handleCopy("whatsapp", WHATSAPP_DISPLAY)}
                aria-label="Copy WhatsApp number"
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                  copiedKey === "whatsapp"
                    ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                    : "border-white/10 bg-white/[0.04] text-[#cbd5e1] hover:border-[#25D366]/50 hover:text-white"
                }`}
              >
                {copiedKey === "whatsapp" ? (
                  <>
                    <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.6} />
                    Copy
                  </>
                )}
              </button>
            </div>

            {/* Gmail row */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#080d1d]/70 p-2 transition-colors hover:border-cyan-400/35">
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="inline-flex min-w-0 items-center gap-3 text-sm font-medium text-[#f8fafc] transition-colors hover:text-cyan-300"
              >
                  <GmailIcon className="h-5 w-9" />
                <span className="break-all">{CONTACT_EMAIL}</span>
              </a>
              <button
                type="button"
                onClick={() => handleCopy("email", CONTACT_EMAIL)}
                aria-label="Copy email address"
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                  copiedKey === "email"
                    ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-300"
                    : "border-white/10 bg-white/[0.04] text-[#cbd5e1] hover:border-cyan-400/45 hover:text-white"
                }`}
              >
                {copiedKey === "email" ? (
                  <>
                    <Check className="h-3.5 w-3.5" strokeWidth={1.8} />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" strokeWidth={1.6} />
                    Copy
                  </>
                )}
              </button>
            </div>

            <div className="grid gap-2.5 pt-1 sm:grid-cols-2">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.key}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center gap-2.5 rounded-xl border border-white/10 bg-[#080d1d]/65 px-4 py-3 text-sm font-medium text-[#cbd5e1] transition-all hover:-translate-y-0.5 hover:text-white ${item.hoverClass}`}
                >
                  <SocialIcon name={item.key} className={`h-4 w-4 ${item.colorClass}`} />
                  <span>{item.label}</span>
                </a>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-cyan-400/20 bg-cyan-500/[0.06] p-4 text-sm text-[#cbd5e1]">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" strokeWidth={1.6} />
            <p className="leading-6">
              Submissions are validated and delivered securely. Rate-limited to prevent spam.
            </p>
          </div>
        </GlassCard>

        <GlassCard className="p-6 sm:p-8">
          <form onSubmit={handleSubmit} method="post" noValidate className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="contact-name" className="text-xs font-medium text-[#cbd5e1]">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Ali Raza"
                  maxLength={100}
                  className={inputClass(Boolean(fieldErrors.name))}
                />
                {fieldErrors.name ? (
                  <p className="text-xs text-rose-300">{fieldErrors.name}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-email" className="text-xs font-medium text-[#cbd5e1]">
                  Your Email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className={inputClass(Boolean(fieldErrors.email))}
                />
                {fieldErrors.email ? (
                  <p className="text-xs text-rose-300">{fieldErrors.email}</p>
                ) : null}
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-subject" className="text-xs font-medium text-[#cbd5e1]">
                Subject
              </label>
              <input
                id="contact-subject"
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Project collaboration or role inquiry"
                maxLength={150}
                className={inputClass(Boolean(fieldErrors.subject))}
              />
              {fieldErrors.subject ? (
                <p className="text-xs text-rose-300">{fieldErrors.subject}</p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-message" className="text-xs font-medium text-[#cbd5e1]">
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Tell me about your project, goals, or timeline..."
                maxLength={3000}
                rows={6}
                className={`${inputClass(Boolean(fieldErrors.message))} resize-y`}
              />
              {fieldErrors.message ? (
                <p className="text-xs text-rose-300">{fieldErrors.message}</p>
              ) : null}
            </div>

            {submitError ? (
              <div
                role="alert"
                className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm leading-6 text-rose-200"
              >
                {submitError}
              </div>
            ) : null}

            {submitted ? (
              <div
                role="status"
                className="flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
              >
                <Check className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                Message sent successfully! I&apos;ll get back to you soon.
              </div>
            ) : null}

            <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="submit"
                disabled={submitting}
                className="prism-button-primary inline-flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.8} />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" strokeWidth={1.7} />
                    Send Message
                  </>
                )}
              </button>
              <span className="text-xs text-[#64748b]">
                {formData.message.length}/3000 characters
              </span>
            </div>
          </form>
        </GlassCard>
      </div>
    </div>
  );
}

export default Contact;
