import { z } from "zod";

export const ROLES = ["engineer", "designer", "product", "founder", "other"] as const;
export const PLANS = ["free", "team", "scale"] as const;

const required = (msg: string) => z.string().trim().min(1, msg);

export const accountSchema = z.object({
  name: required("Enter your full name.")
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name must be 80 characters or fewer."),
  email: required("Enter your email address.").pipe(
    z.email("Enter a valid email, like name@example.com."),
  ),
});

export const workspaceSchema = z.object({
  workspace: required("Enter a workspace name.")
    .min(3, "Workspace name must be at least 3 characters.")
    .max(40, "Workspace name must be 40 characters or fewer.")
    .regex(/^[\w\s-]+$/, "Use letters, numbers, spaces, and hyphens only."),
  role: z.enum(ROLES, { error: "Choose the role that fits you best." }),
});

export const planSchema = z.object({
  plan: z.enum(PLANS, { error: "Choose a plan." }),
  terms: z.literal("on", { error: "Accept the terms to create your workspace." }),
});

type Step = { id: number; title: string; heading: string; schema: z.ZodObject };

export const STEPS: readonly Step[] = [
  { id: 1, title: "Account", heading: "Create your account", schema: accountSchema },
  { id: 2, title: "Workspace", heading: "Set up your workspace", schema: workspaceSchema },
  { id: 3, title: "Plan", heading: "Choose a plan", schema: planSchema },
];

export const fullSchema = z.object({
  ...accountSchema.shape,
  ...workspaceSchema.shape,
  ...planSchema.shape,
});

export type FieldName = keyof z.input<typeof fullSchema>;
export type Values = Record<FieldName, string>;
export type FieldErrors = Partial<Record<FieldName, string[]>>;
export type Messages = Partial<Record<FieldName, string>>;

export const ALL_FIELDS = Object.keys(fullSchema.shape) as FieldName[];
export const stepFields = (step: number) =>
  Object.keys(STEPS[step - 1].schema.shape) as FieldName[];

/** Never written to the URL: consent must be given explicitly every time. */
export const TRANSIENT: FieldName[] = ["terms"];
