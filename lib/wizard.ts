import { z } from "zod";
import {
  ALL_FIELDS, STEPS, TRANSIENT, stepFields,
  type FieldErrors, type FieldName, type Messages, type Values,
} from "./schema";

type Getter = { get(name: string): unknown };

/** Works for FormData and URLSearchParams alike. Missing keys become "". */
export function readValues(src: Getter): Values {
  return Object.fromEntries(
    ALL_FIELDS.map((f) => {
      const v = src.get(f);
      return [f, typeof v === "string" ? v : ""];
    }),
  ) as Values;
}

export function toSearchParams(raw: Record<string, string | string[] | undefined>) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(raw)) {
    const s = Array.isArray(v) ? v[0] : v;
    if (s !== undefined) p.set(k, s);
  }
  return p;
}

export function parseStep(v: unknown): number {
  const n = Number(v);
  return Number.isInteger(n) ? Math.min(Math.max(n, 1), STEPS.length) : 1;
}

export function toQuery(values: Partial<Values>, step: number): string {
  const p = new URLSearchParams({ step: String(step) });
  for (const f of ALL_FIELDS) {
    const v = values[f];
    if (v && !TRANSIENT.includes(f)) p.set(f, v);
  }
  return p.toString();
}

/** Same schema runs on the server (authoritative) and the client (instant feedback). */
export function validateStep(values: Values, step: number): FieldErrors {
  const subset = Object.fromEntries(stepFields(step).map((f) => [f, values[f]]));
  const r = STEPS[step - 1].schema.safeParse(subset);
  return r.success ? {} : (z.flattenError(r.error).fieldErrors as FieldErrors);
}

export function validateField(name: FieldName, value: string, step: number): string | undefined {
  const shape = STEPS[step - 1].schema.shape as Record<string, z.ZodType>;
  const r = shape[name].safeParse(value);
  return r.success ? undefined : r.error.issues[0]?.message;
}

export function firstMessages(errors: FieldErrors): Messages {
  return Object.fromEntries(Object.entries(errors).map(([k, v]) => [k, v?.[0]]));
}

/** Highest step a visitor may open: every earlier step must already be valid. */
export function firstIncompleteStep(values: Values): number {
  for (const s of STEPS) {
    if (Object.keys(validateStep(values, s.id)).length) return s.id;
  }
  return STEPS.length;
}
