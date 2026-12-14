import type { ReactNode } from "react";
import type { FieldName } from "@/lib/schema";

type Base = { name: FieldName; label: string; hint?: string; error?: string };
type Option = { value: string; label: string; description?: string };

const id = (n: string) => `f-${n}`;
const describedBy = (name: string, hint?: string) =>
  [hint ? `${id(name)}-hint` : null, `${id(name)}-error`].filter(Boolean).join(" ");

/** Always mounted so the live region exists before the message appears. */
function FieldError({ name, error }: { name: string; error?: string }) {
  return (
    <div id={`${id(name)}-error`} aria-live="polite">
      {error && (
        <p className="error">
          <span aria-hidden="true">⚠ </span>
          <span className="sr-only">Error: </span>
          {error}
        </p>
      )}
    </div>
  );
}

const Hint = ({ name, hint }: { name: string; hint?: string }) =>
  hint ? <p className="hint" id={`${id(name)}-hint`}>{hint}</p> : null;

export function TextField(
  p: Base & {
    value: string;
    type?: "text" | "email";
    autoComplete?: string;
    onChange: (v: string) => void;
    onBlur: () => void;
  },
) {
  return (
    <div className="field">
      <label htmlFor={id(p.name)}>{p.label}</label>
      <Hint name={p.name} hint={p.hint} />
      <input
        id={id(p.name)} name={p.name} type={p.type ?? "text"} value={p.value}
        autoComplete={p.autoComplete} aria-required="true"
        aria-invalid={p.error ? "true" : undefined}
        aria-describedby={describedBy(p.name, p.hint)}
        onChange={(e) => p.onChange(e.target.value)} onBlur={p.onBlur}
      />
      <FieldError name={p.name} error={p.error} />
    </div>
  );
}

export function SelectField(
  p: Base & { value: string; options: Option[]; placeholder: string; onChange: (v: string) => void },
) {
  return (
    <div className="field">
      <label htmlFor={id(p.name)}>{p.label}</label>
      <Hint name={p.name} hint={p.hint} />
      <select
        id={id(p.name)} name={p.name} value={p.value} aria-required="true"
        aria-invalid={p.error ? "true" : undefined}
        aria-describedby={describedBy(p.name, p.hint)}
        onChange={(e) => p.onChange(e.target.value)}
      >
        <option value="">{p.placeholder}</option>
        {p.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <FieldError name={p.name} error={p.error} />
    </div>
  );
}

export function RadioGroupField(
  p: Base & { value: string; options: Option[]; onChange: (v: string) => void },
) {
  return (
    <fieldset
      className="field" role="radiogroup" aria-required="true"
      aria-invalid={p.error ? "true" : undefined}
      aria-describedby={describedBy(p.name, p.hint)}
    >
      <legend>{p.label}</legend>
      <Hint name={p.name} hint={p.hint} />
      {p.options.map((o) => (
        <label key={o.value} className="choice">
          <input
            type="radio" id={`${id(p.name)}-${o.value}`} name={p.name} value={o.value}
            checked={p.value === o.value} onChange={() => p.onChange(o.value)}
          />
          <span>
            <strong>{o.label}</strong>
            {o.description && <span className="hint"> {o.description}</span>}
          </span>
        </label>
      ))}
      <FieldError name={p.name} error={p.error} />
    </fieldset>
  );
}

export function CheckboxField(
  p: Omit<Base, "label"> & { label: ReactNode; checked: boolean; onChange: (v: string) => void },
) {
  return (
    <div className="field">
      <label className="choice">
        <input
          type="checkbox" id={id(p.name)} name={p.name} value="on" checked={p.checked}
          aria-required="true" aria-invalid={p.error ? "true" : undefined}
          aria-describedby={describedBy(p.name, p.hint)}
          onChange={(e) => p.onChange(e.target.checked ? "on" : "")}
        />
        <span>{p.label}</span>
      </label>
      <FieldError name={p.name} error={p.error} />
    </div>
  );
}
