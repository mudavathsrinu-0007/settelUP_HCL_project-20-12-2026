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
          className="block text-sm font-medium text-slate-700"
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
            w-full rounded-lg border bg-white px-3 py-2.5
            outline-none transition-colors
            focus:ring-2 focus:ring-blue-500
            ${error ? 'border-red-500' : 'border-slate-300'}
            ${className}
          `}
        />

        {error && (
          <p
            id={`${inputId}-error`}
            className="text-sm text-red-600"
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
