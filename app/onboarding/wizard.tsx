"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import {
  ALL_FIELDS, PLANS, ROLES, STEPS, stepFields,
  type FieldName, type Messages, type Values,
} from "@/lib/schema";
import { firstMessages, toQuery, validateField, validateStep } from "@/lib/wizard";
import { CheckboxField, RadioGroupField, SelectField, TextField } from "@/components/fields";
import { submitStep, type FormState } from "./actions";

const ROLE_OPTIONS = ROLES.map((r) => ({ value: r, label: r[0].toUpperCase() + r.slice(1) }));
const PLAN_OPTIONS = [
  { value: PLANS[0], label: "Free", description: "Up to 3 members, community support." },
  { value: PLANS[1], label: "Team", description: "Unlimited members, shared dashboards." },
  { value: PLANS[2], label: "Scale", description: "Single sign-on and audit logs." },
];
const LABELS: Record<FieldName, string> = {
  name: "Full name", email: "Email", workspace: "Workspace name",
  role: "Role", plan: "Plan", terms: "Terms",
};

export function Wizard({ step, initialValues }: { step: number; initialValues: Values }) {
  const def = STEPS[step - 1];
  const fields = stepFields(step);

  const [state, formAction, pending] = useActionState<FormState, FormData>(submitStep, {
    status: "idle", step, errors: {}, attempt: 0,
  });
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState<Messages>({});
  const [touched, setTouched] = useState<Set<FieldName>>(new Set());
  const [summaryTick, setSummaryTick] = useState(0);

  const headingRef = useRef<HTMLHeadingElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);

  // Moving to a later step: send focus to the new heading so screen readers announce it.
  useEffect(() => {
    if (step > 1) headingRef.current?.focus();
  }, [step]);

  // Adopt authoritative server errors (client check bypassed or JS slow to hydrate).
  useEffect(() => {
    if (state.attempt === 0) return;
    setErrors(firstMessages(state.errors));
    setTouched(new Set(fields));
    setSummaryTick((t) => t + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.attempt]);

  useEffect(() => {
    if (summaryTick) summaryRef.current?.focus();
  }, [summaryTick]);

  // Persist in-progress values to the URL (debounced) so refresh/share/back keep them.
  useEffect(() => {
    if (!mounted.current) { mounted.current = true; return; }
    const t = setTimeout(
      () => window.history.replaceState(null, "", `?${toQuery(values, step)}`),
      250,
    );
    return () => clearTimeout(t);
  }, [values, step]);

  // "Reward early, punish late": text fields validate on blur, then live on change.
  // Choice fields (select/radio/checkbox) validate immediately.
  function change(name: FieldName, value: string, eager = false) {
    setValues((v) => ({ ...v, [name]: value }));
    if (eager || touched.has(name)) {
      setTouched((t) => new Set(t).add(name));
      setErrors((e) => ({ ...e, [name]: validateField(name, value, step) }));
    }
  }
  function blur(name: FieldName) {
    setTouched((t) => new Set(t).add(name));
    setErrors((e) => ({ ...e, [name]: validateField(name, values[name], step) }));
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    if (pending) return e.preventDefault();
    const found = validateStep(values, step);
    if (!Object.keys(found).length) return; // valid: let the server action run
    e.preventDefault();
    setErrors(firstMessages(found));
    setTouched(new Set(fields));
    setSummaryTick((t) => t + 1);
  }

  function focusField(e: React.MouseEvent<HTMLAnchorElement>, name: FieldName) {
    e.preventDefault();
    const el = e.currentTarget
      .closest("form")
      ?.querySelector<HTMLElement>(`[name="${name}"]:not([type="hidden"])`);
    el?.focus();
    el?.scrollIntoView({ block: "center" });
  }

  const invalid = fields.filter((f) => errors[f]);

  return (
    <form action={formAction} onSubmit={onSubmit} noValidate className="wizard" aria-labelledby="wizard-heading">
      <nav aria-label="Onboarding progress">
        <ol className="progress">
          {STEPS.map((s) => {
            const status = s.id < step ? "complete" : s.id === step ? "current" : "upcoming";
            return (
              <li key={s.id} data-status={status} aria-current={status === "current" ? "step" : undefined}>
                <span className="marker" aria-hidden="true">{status === "complete" ? "✓" : s.id}</span>
                <span>
                  {s.title}
                  {status !== "current" && (
                    <span className="sr-only">{status === "complete" ? " (completed)" : " (not started)"}</span>
                  )}
                </span>
              </li>
            );
          })}
        </ol>
      </nav>

      <h1 id="wizard-heading" ref={headingRef} tabIndex={-1}>
        <span className="sr-only">Step {step} of {STEPS.length}: </span>
        {def.heading}
      </h1>
      <p className="hint">All fields are required.</p>

      {summaryTick > 0 && invalid.length > 0 && (
        <div ref={summaryRef} tabIndex={-1} role="group" aria-labelledby="summary-title" className="summary">
          <h2 id="summary-title">
            {invalid.length === 1 ? "1 problem to fix" : `${invalid.length} problems to fix`}
          </h2>
          <ul>
            {invalid.map((f) => (
              <li key={f}>
                <a href={`#f-${f}`} onClick={(e) => focusField(e, f)}>
                  {LABELS[f]}: {errors[f]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <input type="hidden" name="step" value={step} />
      {ALL_FIELDS.filter((f) => !fields.includes(f)).map((f) => (
        <input key={f} type="hidden" name={f} value={values[f]} />
      ))}

      {step === 1 && (
        <>
          <TextField name="name" label="Full name" autoComplete="name" value={values.name}
            error={errors.name} onChange={(v) => change("name", v)} onBlur={() => blur("name")} />
          <TextField name="email" label="Email" type="email" autoComplete="email"
            hint="We'll send a confirmation link here." value={values.email}
            error={errors.email} onChange={(v) => change("email", v)} onBlur={() => blur("email")} />
        </>
      )}

      {step === 2 && (
        <>
          <TextField name="workspace" label="Workspace name" autoComplete="organization"
            hint="Letters, numbers, spaces, and hyphens." value={values.workspace}
            error={errors.workspace} onChange={(v) => change("workspace", v)} onBlur={() => blur("workspace")} />
          <SelectField name="role" label="Your role" placeholder="Select a role" options={ROLE_OPTIONS}
            value={values.role} error={errors.role} onChange={(v) => change("role", v, true)} />
        </>
      )}

      {step === 3 && (
        <>
          <RadioGroupField name="plan" label="Plan" options={PLAN_OPTIONS} value={values.plan}
            error={errors.plan} onChange={(v) => change("plan", v, true)} />
          <CheckboxField name="terms" label="I accept the terms of service and privacy policy."
            checked={values.terms === "on"} error={errors.terms} onChange={(v) => change("terms", v, true)} />
        </>
      )}

      <div className="actions">
        {step > 1 && (
          <Link className="btn btn-quiet" href={`/onboarding?${toQuery(values, step - 1)}`}>Back</Link>
        )}
        <button className="btn" type="submit" aria-disabled={pending}>
          {pending ? "Saving…" : step === STEPS.length ? "Create workspace" : "Continue"}
        </button>
      </div>
    </form>
  );
}
