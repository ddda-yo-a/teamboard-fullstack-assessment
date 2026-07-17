import { TextareaHTMLAttributes } from 'react';

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
};

export function Textarea({ id, label, error, className = '', ...props }: TextareaProps): React.JSX.Element {
  const inputId = id ?? props.name;
  const errorId = error && inputId ? `${inputId}-error` : undefined;

  return (
    <div className={`field ${className}`}>
      <label htmlFor={inputId}>{label}</label>
      <textarea id={inputId} aria-invalid={Boolean(error)} aria-describedby={errorId} {...props} />
      {error ? (
        <p className="field-error" id={errorId}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
