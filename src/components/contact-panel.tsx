"use client";

/*
 * Contact form, the same file on every CodeLove site. It takes the text colour and font of the page around it,
 * so it fits light and dark themes; only the accent comes in as a prop.
 * A message is saved to contact/{id} in Firestore (project codelove-analytics). Visitors can only add one;
 * reading them needs the owner's login: admin.codelove.in -> Contact.
 */
import { useRef, useState, type CSSProperties, type FormEvent } from "react";

const PROJECT = "codelove-analytics";
const API_KEY = "AIzaSyDxvgBOnJBPpUNgoYk_8Dpk85ahxMrqv5I";
const DOCS = `projects/${PROJECT}/databases/(default)/documents`;
const COMMIT_URL = `https://firestore.googleapis.com/v1/${DOCS}:commit?key=${API_KEY}`;
const WHATSAPP = "https://wa.me/916369494396";

const TOPICS = ["Question", "Bug report", "Feature idea", "Business", "Other"];
const MAX_MESSAGE = 3000;
// Same check as firestore.rules, so a bad address is caught here and not refused by the server.
const EMAIL_OK = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const CSS = `
.clc{--clc-line:color-mix(in srgb,currentColor 24%,transparent);--clc-soft:color-mix(in srgb,currentColor 72%,transparent);--clc-bad:color-mix(in srgb,#ef4444 80%,currentColor);container-type:inline-size;width:100%;text-align:left;line-height:1.5;font-size:1rem}
.clc *{box-sizing:border-box}
.clc-grid{display:grid;gap:32px}
.clc h2.clc-h{margin:0;padding:0;font-size:1.375rem;line-height:1.25;font-weight:700;color:inherit}
.clc p.clc-p{margin:0;font-size:.9375rem;color:var(--clc-soft)}
.clc-form{display:grid;gap:20px;margin:0}
.clc-row{display:grid;gap:20px}
.clc-f{display:block;min-width:0;margin:0;padding:0;border:0;font-size:.875rem;font-weight:600;color:inherit}
.clc .clc-in{display:block;width:100%;margin:8px 0 0;padding:11px 14px;border:1px solid var(--clc-line);border-radius:10px;background:color-mix(in srgb,currentColor 4%,transparent);color:inherit;font:inherit;font-size:1rem;font-weight:400;line-height:1.5;outline:none;box-shadow:none;transition:border-color .15s}
.clc .clc-in::placeholder{color:currentColor;opacity:.5}
.clc .clc-in:focus{border-color:var(--clc-a);box-shadow:0 0 0 3px color-mix(in srgb,var(--clc-a) 24%,transparent)}
.clc .clc-in[aria-invalid=true]{border-color:var(--clc-bad)}
.clc textarea.clc-in{min-height:160px;resize:vertical}
.clc .clc-err{display:block;margin:6px 0 0;font-size:.875rem;font-weight:400;color:var(--clc-bad)}
.clc fieldset.clc-f{min-inline-size:0}
.clc legend{padding:0;margin:0;font:inherit;color:inherit}
.clc-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
.clc label.clc-chip{position:relative;display:inline-block;margin:0;padding:7px 14px;border:1px solid var(--clc-line);border-radius:999px;font-size:.875rem;font-weight:500;color:var(--clc-soft);cursor:pointer;transition:background-color .15s,color .15s}
.clc label.clc-chip:hover{color:inherit}
.clc label.clc-chip[data-on=true]{background:var(--clc-a);border-color:var(--clc-a);color:var(--clc-i)}
.clc label.clc-chip:focus-within{outline:2px solid var(--clc-a);outline-offset:2px}
.clc .clc-chip input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
.clc-hp{display:none}
.clc-end{display:flex;flex-wrap:wrap;align-items:center;gap:12px 18px}
.clc button.clc-btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px;margin:0;padding:10px 24px;border:1px solid var(--clc-a);border-radius:10px;background:var(--clc-a);color:var(--clc-i);font:inherit;font-size:.9375rem;font-weight:700;cursor:pointer;transition:opacity .15s}
.clc button.clc-btn:hover{opacity:.9}
.clc button.clc-btn:disabled{opacity:.6;cursor:default}
.clc button.clc-btn:focus-visible,.clc a.clc-way:focus-visible{outline:2px solid var(--clc-a);outline-offset:3px}
.clc button.clc-btn[data-plain=true]{background:transparent;border-color:var(--clc-line);color:inherit}
.clc-note{font-size:.8125rem;color:var(--clc-soft)}
.clc-fail{margin:0;padding:12px 14px;border:1px solid var(--clc-bad);border-radius:10px;font-size:.9375rem;color:var(--clc-bad)}
.clc-ways{display:grid;gap:12px;align-content:start}
.clc a.clc-way{display:block;padding:16px 18px;border:1px solid var(--clc-line);border-radius:12px;color:inherit;text-decoration:none;transition:border-color .15s}
.clc a.clc-way:hover{border-color:var(--clc-a)}
.clc-way b{display:block;font-size:.875rem;font-weight:600;color:var(--clc-soft)}
.clc-way span{display:block;margin-top:2px;font-size:1rem;font-weight:600;overflow-wrap:anywhere}
.clc-done{display:grid;gap:10px;justify-items:start}
.clc-done svg{width:40px;height:40px;color:#10b981}
.clc-done b{color:inherit;overflow-wrap:anywhere}
@container (min-width:520px){.clc-row,.clc-ways{grid-template-columns:1fr 1fr}}
@container (min-width:760px){.clc-grid[data-ways=true]{grid-template-columns:minmax(0,1fr) 260px;gap:40px}.clc-ways{grid-template-columns:1fr}}
@container (max-width:519px){.clc button.clc-btn[type=submit]{width:100%}}
`;

type Errors = { name?: string; email?: string; message?: string; form?: string };

type Props = {
  /** Host name of this site, saved with the message. */
  site: string;
  /** Address shown beside the form and in the failure text. */
  email: string;
  accent: string;
  accentInk: string;
  /** Hint in the message box when "Bug report" is chosen. */
  bugHint?: string;
  /** Email and WhatsApp boxes beside the form. Off where the page already shows them. */
  ways?: boolean;
  title?: string;
};

export default function ContactPanel({
  site,
  email: ownerEmail,
  accent,
  accentInk,
  bugHint = "What happened? Add your device and browser.",
  ways = true,
  title = "Send a message",
}: Props) {
  const [topic, setTopic] = useState(TOPICS[0]);
  const [errors, setErrors] = useState<Errors>({});
  const [sending, setSending] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const [length, setLength] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const data = new FormData(e.currentTarget);
    const read = (key: string) => String(data.get(key) ?? "").trim();
    const name = read("name");
    const email = read("email");
    const message = read("message");

    const found: Errors = {};
    if (!name) found.name = "Enter your name.";
    if (!EMAIL_OK.test(email)) found.email = "Enter a valid email so we can reply.";
    if (message.length < 5) found.message = "Write a short message.";
    setErrors(found);
    const firstBad = found.name ? "name" : found.email ? "email" : found.message ? "message" : "";
    if (firstBad) {
      formRef.current?.querySelector<HTMLElement>(`[name="${firstBad}"]`)?.focus();
      return;
    }
    // Hidden field: people never see it, form-filling bots do.
    if (read("website")) {
      setSentTo(email);
      return;
    }

    setSending(true);
    try {
      const id = `c_${crypto.randomUUID().replace(/-/g, "")}`;
      const text = (value: string) => ({ stringValue: value });
      const res = await fetch(COMMIT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          writes: [
            {
              update: {
                name: `${DOCS}/contact/${id}`,
                fields: {
                  site: text(site),
                  name: text(name),
                  email: text(email),
                  topic: text(topic),
                  message: text(message),
                  status: text("new"),
                },
              },
              currentDocument: { exists: false },
              updateTransforms: [{ fieldPath: "createdAt", setToServerValue: "REQUEST_TIME" }],
            },
          ],
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setSentTo(email);
    } catch {
      setErrors({ form: `Your message was not sent. Try again, or email ${ownerEmail}.` });
    } finally {
      setSending(false);
    }
  }

  const error = (id: string, text?: string) =>
    text ? (
      <span id={id} className="clc-err">
        {text}
      </span>
    ) : null;

  return (
    <div className="clc" style={{ "--clc-a": accent, "--clc-i": accentInk } as CSSProperties}>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div className="clc-grid" data-ways={ways}>
        {sentTo ? (
          <div className="clc-done" role="status">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="m8 12.5 2.7 2.7L16 9.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <h2 className="clc-h">Message sent</h2>
            <p className="clc-p">
              Thanks for writing. The reply will come to <b>{sentTo}</b>.
            </p>
            <button
              type="button"
              className="clc-btn"
              data-plain="true"
              onClick={() => {
                setSentTo("");
                setErrors({});
                setLength(0);
              }}
            >
              Send another message
            </button>
          </div>
        ) : (
          <form ref={formRef} className="clc-form" onSubmit={handleSubmit} noValidate>
            <h2 className="clc-h">{title}</h2>
            <div className="clc-row">
              <label className="clc-f">
                Name
                <input
                  className="clc-in"
                  name="name"
                  autoComplete="name"
                  maxLength={60}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "clc-name-error" : undefined}
                />
                {error("clc-name-error", errors.name)}
              </label>
              <label className="clc-f">
                Email
                <input
                  className="clc-in"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={120}
                  placeholder="you@example.com"
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "clc-email-error" : undefined}
                />
                {error("clc-email-error", errors.email)}
              </label>
            </div>

            <fieldset className="clc-f">
              <legend>What is it about?</legend>
              <div className="clc-chips">
                {TOPICS.map((t) => (
                  <label key={t} className="clc-chip" data-on={topic === t}>
                    <input type="radio" name="topic" value={t} checked={topic === t} onChange={() => setTopic(t)} />
                    {t}
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="clc-f">
              Message
              <textarea
                className="clc-in"
                name="message"
                rows={6}
                maxLength={MAX_MESSAGE}
                placeholder={topic === "Bug report" ? bugHint : "Write your message"}
                onChange={(e) => setLength(e.target.value.length)}
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? "clc-message-error" : undefined}
              />
              {error("clc-message-error", errors.message)}
            </label>
            {length > MAX_MESSAGE - 300 ? (
              <span className="clc-note">
                {length} / {MAX_MESSAGE}
              </span>
            ) : null}

            <div className="clc-hp" aria-hidden="true">
              <input name="website" tabIndex={-1} autoComplete="off" />
            </div>

            {errors.form ? (
              <p className="clc-fail" role="alert">
                {errors.form}
              </p>
            ) : null}

            <div className="clc-end">
              <button type="submit" className="clc-btn" disabled={sending}>
                {sending ? "Sending…" : "Send message"}
              </button>
              <span className="clc-note">Your email is used only to reply to you.</span>
            </div>
          </form>
        )}

        {ways ? (
          <div className="clc-ways">
            <a className="clc-way" href={`mailto:${ownerEmail}`}>
              <b>Email</b>
              <span>{ownerEmail}</span>
            </a>
            <a className="clc-way" href={WHATSAPP} target="_blank" rel="noopener noreferrer">
              <b>WhatsApp</b>
              <span>Chat with us</span>
            </a>
          </div>
        ) : null}
      </div>
    </div>
  );
}
