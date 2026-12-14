"use server";

import { redirect } from "next/navigation";
import { fullSchema, STEPS, type FieldErrors } from "@/lib/schema";
import { firstIncompleteStep, parseStep, readValues, toQuery, validateStep } from "@/lib/wizard";

export type FormState = {
  status: "idle" | "error";
  step: number;
  errors: FieldErrors;
  /** Increments on every failed submit so the client can re-focus the summary. */
  attempt: number;
};

export async function submitStep(prev: FormState, formData: FormData): Promise<FormState> {
  const step = parseStep(formData.get("step"));
  const values = readValues(formData);

  // Never trust the client: re-validate with the same schema.
  const errors = validateStep(values, step);
  if (Object.keys(errors).length) {
    return { status: "error", step, errors, attempt: prev.attempt + 1 };
  }

  if (step < STEPS.length) redirect(`/onboarding?${toQuery(values, step + 1)}`);

  // Final step: earlier steps arrived via hidden inputs, so validate everything.
  const parsed = fullSchema.safeParse(values);
  if (!parsed.success) redirect(`/onboarding?${toQuery(values, firstIncompleteStep(values))}`);

  // TODO: persist parsed.data (database, auth provider, etc.)
  redirect(`/onboarding/complete?name=${encodeURIComponent(parsed.data.name)}`);
}
