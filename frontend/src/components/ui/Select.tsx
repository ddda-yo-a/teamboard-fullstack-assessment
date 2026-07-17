import { SelectHTMLAttributes } from 'react';

type SelectOption = {
  value: string;
  label: string;
};

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string;
  options: SelectOption[];
};

export function Select({
  id,
  label,
  error,
  options,
  className = '',
  ...props
}: SelectProps): React.JSX.Element {
  const inputId = id ?? props.name;
  const errorId = error && inputId ? `${inputId}-error` : undefined;

  return (
    <div className={`field ${className}`}>
      <label htmlFor={inputId}>{label}</label>
      <select id={inputId} aria-invalid={Boolean(error)} aria-describedby={errorId} {...props}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error ? (
        <p className="field-error" id={errorId}>
          {error}
        </p>
      ) : null}
    </div>
  );
}
