import Link from "next/link";

export const metadata = { title: "Workspace created" };

export default async function Complete({
  searchParams,
}: {
  searchParams: Promise<{ name?: string }>;
}) {
  const { name } = await searchParams;
  const first = name?.trim().split(/\s+/)[0];
  return (
    <main>
      <div className="wizard">
        <h1>{first ? `You're all set, ${first}.` : "You're all set."}</h1>
        <p>Your workspace has been created.</p>
        <Link className="btn btn-quiet" href="/onboarding">Start over</Link>
      </div>
    </main>
  );
}
