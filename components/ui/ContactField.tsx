import type { InputHTMLAttributes } from "react";

type ContactFieldProps = Pick<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "inputMode" | "autoComplete" | "spellCheck"
> & {
  name: "email" | "subject" | "message";
  label: string;
  placeholder: string;
  error?: string;
  multiline?: boolean;
};

/** Campo del formulario con trazo de foco, marca de validez y error asociado. */
export function ContactField({ name, label, error, type, multiline = false, ...control }: ContactFieldProps) {
  const errorId = `${name}-error`;
  const shared = {
    ...control,
    id: name,
    name,
    required: true,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? errorId : undefined,
  };

  return (
    <div className="form-field" data-field={name}>
      <label htmlFor={name}>{label}</label>
      <div className="form-control">
        {multiline ? <textarea {...shared} rows={5} /> : <input {...shared} type={type} />}
        <span className="form-trace" aria-hidden="true" />
        <svg className="form-check" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path d="M2.5 8.5 6.5 12.5 13.5 4" pathLength={1} />
        </svg>
      </div>
      {error ? <span id={errorId} className="field-error">{error}</span> : null}
    </div>
  );
}
