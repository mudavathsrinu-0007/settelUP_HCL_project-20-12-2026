import type { ButtonHTMLAttributes } from 'react';
import { LoaderCircle } from 'lucide-react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  isLoading?: boolean;
  variant?: 'primary' | 'secondary' | 'danger' | 'outline';
}

const variants = {
  primary:
    'bg-[#059669] text-white hover:bg-[#047857] shadow-sm shadow-[#059669]/25',
  secondary:
    'bg-[#F0F9FF] text-[#0F172A] hover:bg-[#E0F2FE] border border-[#BAE6FD]',
  outline:
    'border border-[#BAE6FD] bg-[#FFFFFF] text-[#0F172A] hover:border-[#059669] hover:text-[#059669]',
  danger:
    'bg-[#DC2626]/10 text-[#DC2626] border border-[#DC2626]/30 hover:bg-[#DC2626]/15',
};

export default function Button({
  children,
  isLoading = false,
  variant = 'primary',
  disabled,
  className = '',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      className={`
        inline-flex items-center justify-center gap-2 rounded-full
        px-5 py-2.5 text-sm font-semibold transition-all duration-150
        active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50
        ${variants[variant]}
        ${className}
      `}
    >
      {isLoading && (
        <LoaderCircle
          size={17}
          className="animate-spin"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}
