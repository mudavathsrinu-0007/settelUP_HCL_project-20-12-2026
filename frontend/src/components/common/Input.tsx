import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
} from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  function Input(
    { label, error, id, className = '', ...props },
    ref
  ) {
    const generatedId = useId();
    const inputId = id || generatedId;

    return (
      <div className="space-y-1.5">
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-[#0F172A]"
        >
          {label}
        </label>

        <input
          {...props}
          id={inputId}
          ref={ref}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          className={`
            w-full rounded-2xl border bg-[#FFFFFF] px-4 py-2.5
            text-sm text-[#0F172A] placeholder-[#64748B]/70
            outline-none transition-all duration-150
            focus:ring-2 focus:ring-[#059669]/20
            ${error ? 'border-[#DC2626] focus:border-[#DC2626]' : 'border-[#CBD5E1] focus:border-[#059669]'}
            ${className}
          `}
        />

        {error && (
          <p
            id={`${inputId}-error`}
            className="text-xs text-[#DC2626]"
            role="alert"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);

export default Input;
