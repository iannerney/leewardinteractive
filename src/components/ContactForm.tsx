"use client";

import { useActionState, useEffect, useRef } from "react";
import { sendContact, type ContactState } from "@/app/actions";

const initial: ContactState = { status: "idle" };

export function ContactForm() {
  // When the form became interactive; the server quietly drops instant (bot) submissions.
  const mountedAt = useRef(0);
  useEffect(() => {
    mountedAt.current = Date.now();
  }, []);

  const [state, action, pending] = useActionState((prev: ContactState, formData: FormData) => {
    formData.set("startedAt", String(mountedAt.current));
    return sendContact(prev, formData);
  }, initial);

  if (state.status === "success") {
    return (
      <div className="form-success" role="status">
        <div className="form-success__icon" aria-hidden>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </div>
        <h3>Message sent</h3>
        <p>{state.message ?? "Thanks! I'll get back to you soon."}</p>
      </div>
    );
  }

  const err = state.errors ?? {};
  const v = state.values;

  return (
    <form key={state.at ?? 0} action={action} className="form" noValidate>
      <div className="form__hp" aria-hidden>
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="form__row">
        <Field label="Name" name="name" autoComplete="name" defaultValue={v?.name} error={err.name} required />
        <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={v?.email} error={err.email} required />
      </div>
      <Field label="Company (optional)" name="company" autoComplete="organization" defaultValue={v?.company} />
      <Field label="What would you like to build?" name="message" textarea defaultValue={v?.message} error={err.message} required />

      <div className="form__footer">
        <button type="submit" className="btn btn--primary" disabled={pending}>
          {pending ? "Sending…" : "Send message"}
          <span className="btn__arrow" aria-hidden>→</span>
        </button>
        <p className={`form__status ${state.status === "error" ? "is-error" : ""}`} role="status" aria-live="polite">
          {state.status === "error" ? state.message : ""}
        </p>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  textarea,
  error,
  required,
  autoComplete,
  defaultValue,
}: {
  label: string;
  name: string;
  type?: string;
  textarea?: boolean;
  error?: string;
  required?: boolean;
  autoComplete?: string;
  defaultValue?: string;
}) {
  const id = `f-${name}`;
  const common = {
    id,
    name,
    required,
    autoComplete,
    defaultValue,
    placeholder: " ",
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? `${id}-err` : undefined,
  };
  return (
    <div className={`field ${error ? "has-error" : ""}`}>
      {textarea ? <textarea rows={5} maxLength={5000} {...common} /> : <input type={type} maxLength={200} {...common} />}
      <label htmlFor={id}>{label}</label>
      {error && (
        <span className="field__error" id={`${id}-err`}>
          {error}
        </span>
      )}
    </div>
  );
}
