// Server Component: reads and validates URL state, guards step access, renders the client wizard.
import { redirect } from "next/navigation";
import { firstIncompleteStep, parseStep, readValues, toQuery, toSearchParams } from "@/lib/wizard";
import { Wizard } from "./wizard";

export const metadata = { title: "Set up your workspace" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function OnboardingPage({ searchParams }: Props) {
  const params = toSearchParams(await searchParams);
  const values = readValues(params);
  const requested = parseStep(params.get("step"));
  const allowed = Math.min(requested, firstIncompleteStep(values));

  // Canonicalise: block skipping ahead and repair missing or garbage ?step=
  if (params.get("step") !== String(allowed)) redirect(`/onboarding?${toQuery(values, allowed)}`);

  // key resets all client state when the step changes
  return (
    <main>
      <Wizard key={allowed} step={allowed} initialValues={values} />
    </main>
  );
}
