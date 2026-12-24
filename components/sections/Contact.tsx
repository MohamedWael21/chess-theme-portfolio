"use client";

import { ArrowUp, ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { motion, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import ChessPiece from "@/components/pieces/ChessPiece";
import FontAwesomeKnight from "@/components/pieces/FontAwesomeKnight";
import { content, profile } from "@/data/content";

type FormStatus = "idle" | "sending" | "success" | "error";

type FieldErrors = {
  name?: string;
  email?: string;
  message?: string;
};

const FLOOR_SQUARES = Array.from({ length: 16 }, (_, index) => ({
  col: index % 8,
  row: Math.floor(index / 8),
}));

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function GithubIcon() {
  return (
    <svg aria-hidden="true" fill="currentColor" focusable="false" height="18" viewBox="0 0 24 24" width="18">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg aria-hidden="true" fill="currentColor" focusable="false" height="18" viewBox="0 0 24 24" width="18">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
    </svg>
  );
}

export default function Contact() {
  const c = content.contact;
  const reducedMotion = useReducedMotion() ?? false;
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  // form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [botcheck, setBotcheck] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<FormStatus>("idle");
  const [serverError, setServerError] = useState<string | null>(null);

  // giant faint king leans toward pointer on desktop fine pointer
  const kingX = useSpring(0, { stiffness: 120, damping: 24 });
  const kingY = useSpring(0, { stiffness: 120, damping: 24 });
  const kingRotate = useSpring(0, { stiffness: 120, damping: 24 });

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = profile.email;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }

    setCopied(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 2400);
  };

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (name.trim().length < 2) next.name = c.form.validation.nameRequired;
    if (!EMAIL_PATTERN.test(email.trim())) next.email = c.form.validation.emailInvalid;
    if (message.trim().length < 10) next.message = c.form.validation.messageRequired;
    return next;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (botcheck.trim().length > 0) return;

    const validationErrors = validate();
    setErrors(validationErrors);
    setServerError(null);

    if (Object.keys(validationErrors).length > 0) {
      setStatus("idle");
      window.requestAnimationFrame(() => errorSummaryRef.current?.focus());
      return;
    }

    const accessKey = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
    if (!accessKey) {
      setStatus("error");
      setServerError(c.form.missingKeyError);
      return;
    }

    setStatus("sending");

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          access_key: accessKey,
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          subject: `Portfolio message from ${name.trim()}`,
          botcheck: "",
        }),
      });

      const data = (await response.json().catch(() => null)) as {
        success?: boolean;
        message?: string;
      } | null;

      if (!response.ok || !data?.success) {
        setStatus("error");
        setServerError(data?.message || c.form.networkError);
        return;
      }

      setStatus("success");
      setName("");
      setEmail("");
      setMessage("");
      setErrors({});
    } catch {
      setStatus("error");
      setServerError(c.form.networkError);
    }
  };

  const errorList = [
    errors.name ? { id: "contact-name", text: errors.name } : null,
    errors.email ? { id: "contact-email", text: errors.email } : null,
    errors.message ? { id: "contact-message", text: errors.message } : null,
  ].filter((item): item is { id: string; text: string } => item !== null);

  const currentYear = new Date().getFullYear();

  return (
    <section
      aria-label={c.sectionLabel}
      className="contact"
      data-surface="dark"
      id="contact"
      onPointerMove={(event) => {
        if (reducedMotion || event.pointerType !== "mouse") return;
        if (window.matchMedia("(pointer: coarse)").matches) return;
        const rect = event.currentTarget.getBoundingClientRect();
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        kingX.set(nx * 24);
        kingY.set(ny * 14);
        kingRotate.set(nx * 10);
      }}
      onPointerLeave={() => {
        kingX.set(0);
        kingY.set(0);
        kingRotate.set(0);
      }}
    >
      {/* cream-to-dark bridge from Education score sheet */}
      <div aria-hidden="true" className="contact__bridge" />

      {/* giant faint king lit from below by board squares */}
      <div aria-hidden="true" className="contact__stage-bg">
        <div className="contact__floor-glow" />
        <div className="contact__floor-wrap">
          <div className="contact__floor">
            {FLOOR_SQUARES.map(({ col, row }) => (
              <span
                key={`${col}-${row}`}
                className={`contact__floor-square${(col + row) % 2 === 0 ? " contact__floor-square--lit" : ""}`}
              />
            ))}
          </div>
        </div>
        <motion.div
          className="contact__king"
          style={reducedMotion ? undefined : { x: kingX, y: kingY, rotate: kingRotate }}
        >
          <ChessPiece className="contact__king-svg" name="king" />
        </motion.div>
      </div>

      <div className="contact__inner">
        <header className="contact__header">
          <motion.p
            className="contact__eyebrow"
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            transition={{ duration: 0.35 }}
            viewport={{ once: true, amount: 0.4 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            {c.eyebrow}
          </motion.p>
          <motion.h2
            className="contact__heading"
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            viewport={{ once: true, amount: 0.4 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            {c.heading} <span>{c.headingAccent}</span>
          </motion.h2>
        </header>

        <div className="contact__grid">
          {/* ── left column: email (copy), GitHub, LinkedIn (no phone!) ── */}
          <motion.div
            className="contact__info"
            initial={reducedMotion ? false : { opacity: 0, y: 22 }}
            transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
            viewport={{ once: true, amount: 0.2 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            <p className="contact__intro">{c.intro}</p>

            <div className="contact__email-card">
              <span className="contact__email-label">{c.emailLabel}</span>
              <button
                aria-label={`Copy email address ${profile.email}`}
                className="contact__email-btn"
                onClick={() => void handleCopyEmail()}
                type="button"
              >
                <Mail aria-hidden="true" className="contact__email-icon" size={18} />
                <span className="contact__email-text">{profile.email}</span>
                <span className={`contact__copy-badge${copied ? " contact__copy-badge--copied" : ""}`}>
                  {copied ? (
                    <>
                      <Check aria-hidden="true" size={14} />
                      <span>{c.copiedLabel}</span>
                    </>
                  ) : (
                    <>
                      <Copy aria-hidden="true" size={14} />
                      <span>{c.copyHint}</span>
                    </>
                  )}
                </span>
              </button>
              <span aria-live="polite" className="sr-only">
                {copied ? `${profile.email} copied to clipboard.` : ""}
              </span>
            </div>

            <div aria-label={c.socialLabel} className="contact__socials" role="group">
              <a
                aria-label={`${c.githubLabel} (opens in a new tab)`}
                className="contact__social-link"
                href={profile.github}
                rel="noopener noreferrer"
                target="_blank"
              >
                <GithubIcon />
                <span>{c.githubLabel}</span>
                <ArrowUpRight aria-hidden="true" className="contact__social-arrow" size={16} />
              </a>
              <a
                aria-label={`${c.linkedinLabel} (opens in a new tab)`}
                className="contact__social-link"
                href={profile.linkedin}
                rel="noopener noreferrer"
                target="_blank"
              >
                <LinkedinIcon />
                <span>{c.linkedinLabel}</span>
                <ArrowUpRight aria-hidden="true" className="contact__social-arrow" size={16} />
              </a>
            </div>
          </motion.div>

          {/* ── right column: Web3Forms form ── */}
          <motion.div
            className="contact__form-wrap"
            initial={reducedMotion ? false : { opacity: 0, y: 26 }}
            transition={{ duration: 0.56, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            viewport={{ once: true, amount: 0.16 }}
            whileInView={{ opacity: 1, y: 0 }}
          >
            {status === "success" ? (
              <div aria-live="polite" className="contact__success" role="status">
                <div aria-hidden="true" className="contact__success-icon">
                  <Check size={24} />
                </div>
                <h3 className="contact__success-title">{c.form.successTitle}</h3>
                <p className="contact__success-body">{c.form.successBody}</p>
                <button
                  className="contact__submit"
                  onClick={() => setStatus("idle")}
                  type="button"
                >
                  <span>{c.form.sendAnotherLabel}</span>
                </button>
              </div>
            ) : (
              <form className="contact__form" noValidate onSubmit={(e) => void handleSubmit(e)}>
                {errorList.length > 0 && (
                  <div
                    ref={errorSummaryRef}
                    aria-labelledby="contact-error-summary-title"
                    className="contact__error-summary"
                    role="alert"
                    tabIndex={-1}
                  >
                    <p className="contact__error-summary-title" id="contact-error-summary-title">
                      {c.form.errorSummaryTitle}
                    </p>
                    <ul className="contact__error-summary-list">
                      {errorList.map((err) => (
                        <li key={err.id}>
                          <a href={`#${err.id}`}>{err.text}</a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {status === "error" && serverError && (
                  <div className="contact__error-summary" role="alert">
                    <p className="contact__error-summary-title">{serverError}</p>
                  </div>
                )}

                {/* hidden honeypot field */}
                <input
                  aria-hidden="true"
                  autoComplete="off"
                  className="sr-only"
                  name="botcheck"
                  onChange={(e) => setBotcheck(e.target.value)}
                  tabIndex={-1}
                  type="text"
                  value={botcheck}
                />

                <div className="contact__field">
                  <label className="contact__label" htmlFor="contact-name">
                    {c.form.nameLabel}
                  </label>
                  <input
                    aria-describedby={errors.name ? "contact-name-error" : undefined}
                    aria-invalid={Boolean(errors.name)}
                    autoComplete="name"
                    className={`contact__input${errors.name ? " contact__input--error" : ""}`}
                    id="contact-name"
                    name="name"
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder={c.form.namePlaceholder}
                    required
                    type="text"
                    value={name}
                  />
                  {errors.name && (
                    <span className="contact__field-error" id="contact-name-error" role="alert">
                      {errors.name}
                    </span>
                  )}
                </div>

                <div className="contact__field">
                  <label className="contact__label" htmlFor="contact-email">
                    {c.form.emailLabel}
                  </label>
                  <input
                    aria-describedby={errors.email ? "contact-email-error" : undefined}
                    aria-invalid={Boolean(errors.email)}
                    autoComplete="email"
                    className={`contact__input${errors.email ? " contact__input--error" : ""}`}
                    id="contact-email"
                    name="email"
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder={c.form.emailPlaceholder}
                    required
                    type="email"
                    value={email}
                  />
                  {errors.email && (
                    <span className="contact__field-error" id="contact-email-error" role="alert">
                      {errors.email}
                    </span>
                  )}
                </div>

                <div className="contact__field">
                  <label className="contact__label" htmlFor="contact-message">
                    {c.form.messageLabel}
                  </label>
                  <textarea
                    aria-describedby={errors.message ? "contact-message-error" : undefined}
                    aria-invalid={Boolean(errors.message)}
                    className={`contact__input contact__textarea${errors.message ? " contact__input--error" : ""}`}
                    id="contact-message"
                    name="message"
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    placeholder={c.form.messagePlaceholder}
                    required
                    rows={5}
                    value={message}
                  />
                  {errors.message && (
                    <span className="contact__field-error" id="contact-message-error" role="alert">
                      {errors.message}
                    </span>
                  )}
                </div>

                <button
                  className="contact__submit"
                  disabled={status === "sending"}
                  type="submit"
                >
                  <span>
                    {status === "sending" ? c.form.sendingLabel : c.form.submitLabel}
                  </span>
                </button>
                <span aria-live="polite" className="sr-only">
                  {status === "sending" ? c.form.sendingLabel : ""}
                </span>
              </form>
            )}
          </motion.div>
        </div>

        {/* ── footer ── */}
        <footer className="footer">
          <div className="footer__identity">
            <p className="footer__name" suppressHydrationWarning>
              © {currentYear} {profile.name}
            </p>
            <p className="footer__credit">
              {c.footer.iconCreditPrefix}{" "}
              <a
                className="footer__credit-link"
                href={c.footer.iconCreditUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                {c.footer.iconCreditLabel}
              </a>{" "}
              {c.footer.iconCreditSuffix}
            </p>
          </div>

          <a className="footer__top-link" data-cursor="knight" href="#home">
            <span aria-hidden="true" className="footer__knight">
              <FontAwesomeKnight className="footer__knight-svg" gradientId="footer-knight-shading" />
            </span>
            <span>{c.footer.backToTop}</span>
            <ArrowUp aria-hidden="true" size={15} />
          </a>
        </footer>
      </div>
    </section>
  );
}
