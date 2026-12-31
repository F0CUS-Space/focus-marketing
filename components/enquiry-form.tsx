"use client";

import { useEffect, useRef, useState } from "react";
import { messageKey, validate, type Enquiry } from "@/lib/enquiry";

type Errors = Partial<Record<keyof Enquiry, string>>;

export function EnquiryForm() {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [status, setStatus] = useState("");

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(messageKey);
      const field = form.current?.elements.namedItem("message") as HTMLTextAreaElement | null;
      if (saved && field && !field.value) field.value = saved;
    } catch {
      // Storage blocked: start with an empty form.
    }
  }, []);

  function showErrors(next: Errors) {
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) (form.current?.elements.namedItem(first) as HTMLElement | null)?.focus();
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();
    const enquiry = { name: get("name"), email: get("email"), message: get("message") };

    setStatus("");
    const found = validate(enquiry);
    showErrors(found);
    if (Object.keys(found).length) return;

    setState("sending");
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(enquiry),
      });
      if (res.ok) {
        try { sessionStorage.removeItem(messageKey); } catch {}
        setState("sent");
        return;
      }
      const body = await res.json().catch(() => ({}));
      if (body.errors) showErrors(body.errors);
      else if (body.error === "not-connected") setStatus("This form isn't connected yet, so your enquiry was not sent.");
      else setStatus("Your enquiry was not sent. Your message is still here, so you can try again.");
    } catch {
      setStatus("Your enquiry was not sent. Check your connection and try again.");
    }
    setState("idle");
  }

  if (state === "sent")
    return (
      <div className="form bubble" role="status">
        <p className="form-status">Enquiry sent. We'll reply to the email address you gave.</p>
      </div>
    );

  const field = (name: keyof Enquiry) => ({
    id: name,
    name,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });
  const error = (name: keyof Enquiry) =>
    errors[name] && <p className="field-error" id={`${name}-error`}>{errors[name]}</p>;

  return (
    <form ref={form} className="form bubble" method="post" noValidate onSubmit={submit}>
      <div className="field">
        <label htmlFor="name">Your name</label>
        <input {...field("name")} type="text" autoComplete="name" />
        {error("name")}
      </div>
      <div className="field">
        <label htmlFor="email">Email</label>
        <input {...field("email")} type="email" autoComplete="email" />
        {error("email")}
      </div>
      <div className="field">
        <label htmlFor="message">What are you working on?</label>
        <textarea {...field("message")} />
        {error("message")}
      </div>
      <button className="button" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send enquiry"}</button>
      <p className="form-status" role="status">{status}</p>
    </form>
  );
}
