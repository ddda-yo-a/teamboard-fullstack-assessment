import { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  icon?: ReactNode;
};

export function Button({
  children,
  className = '',
  variant = 'primary',
  icon,
  type = 'button',
  ...props
}: ButtonProps): React.JSX.Element {
  return (
    <button className={`button button--${variant} ${className}`} type={type} {...props}>
      {icon}
      {children}
    </button>
  );
}
