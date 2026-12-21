import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowUpRight,
  Eye,
  EyeOff,
  LoaderCircle,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react';
import AuthLayout from '../components/layout/AuthLayout';
import { useAuth } from '../hooks/useAuth';
import { getErrorMessage } from '../utils/getErrorMessage';
import {
  registerSchema,
  type RegisterFormValues,
} from '../schemas/registerSchema';

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  async function onSubmit(data: RegisterFormValues) {
    try {
      await registerUser({
        name: data.name,
        email: data.email,
        password: data.password,
      });

      toast.success('Account created successfully. Please sign in.');
      navigate('/login', { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <AuthLayout>
      <div>
        <span className="inline-flex items-center rounded-full bg-[#FEF9C3] px-3 py-1 text-[11px] font-semibold text-[#854D0E]">
          Get started
        </span>
        <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#0F172A]">
          Create your account
        </h2>
        <p className="mt-1.5 text-sm text-[#475569]">
          Start splitting group expenses with real-time settlement tracking.
        </p>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mt-6 space-y-4"
          noValidate
        >
          <div>
            <label
              htmlFor="register-name"
              className="mb-1.5 block text-sm font-medium text-[#0F172A]"
            >
              Full name
            </label>
            <div className="relative">
              <User
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                id="register-name"
                type="text"
                placeholder="Enter your name"
                autoComplete="name"
                aria-invalid={Boolean(errors.name)}
                {...register('name')}
                className={`w-full rounded-2xl border bg-[#FFFFFF] py-2.5 pl-10 pr-4 text-sm text-[#0F172A] placeholder-[#475569]/65 outline-none transition ${
                  errors.name
                    ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-2 focus:ring-[#DC2626]/20'
                    : 'border-[#CBD5E1] focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20'
                }`}
              />
            </div>
            {errors.name && (
              <p className="mt-1.5 text-xs text-[#DC2626]" role="alert">
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="mb-1.5 block text-sm font-medium text-[#0F172A]"
            >
              Email address
            </label>
            <div className="relative">
              <Mail
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                id="register-email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
                {...register('email')}
                className={`w-full rounded-2xl border bg-[#FFFFFF] py-2.5 pl-10 pr-4 text-sm text-[#0F172A] placeholder-[#475569]/65 outline-none transition ${
                  errors.email
                    ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-2 focus:ring-[#DC2626]/20'
                    : 'border-[#CBD5E1] focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20'
                }`}
              />
            </div>
            {errors.email && (
              <p className="mt-1.5 text-xs text-[#DC2626]" role="alert">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="mb-1.5 block text-sm font-medium text-[#0F172A]"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                id="register-password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Create a password"
                autoComplete="new-password"
                aria-invalid={Boolean(errors.password)}
                {...register('password')}
                className={`w-full rounded-2xl border bg-[#FFFFFF] py-2.5 pl-10 pr-11 text-sm text-[#0F172A] placeholder-[#475569]/65 outline-none transition ${
                  errors.password
                    ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-2 focus:ring-[#DC2626]/20'
                    : 'border-[#CBD5E1] focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#64748B] transition hover:text-[#0F172A]"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {errors.password && (
              <p className="mt-1.5 text-xs text-[#DC2626]" role="alert">
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="register-confirm-password"
              className="mb-1.5 block text-sm font-medium text-[#0F172A]"
            >
              Confirm password
            </label>
            <div className="relative">
              <Lock
                size={17}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                id="register-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                placeholder="Confirm your password"
                autoComplete="new-password"
                aria-invalid={Boolean(errors.confirmPassword)}
                {...register('confirmPassword')}
                className={`w-full rounded-2xl border bg-[#FFFFFF] py-2.5 pl-10 pr-11 text-sm text-[#0F172A] placeholder-[#475569]/65 outline-none transition ${
                  errors.confirmPassword
                    ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-2 focus:ring-[#DC2626]/20'
                    : 'border-[#CBD5E1] focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? 'Hide confirm password'
                    : 'Show confirm password'
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#64748B] transition hover:text-[#0F172A]"
              >
                {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="mt-1.5 text-xs text-[#DC2626]" role="alert">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            className="mt-1 inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#059669] px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#059669]/25 transition duration-150 hover:bg-[#047857] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <LoaderCircle
                size={17}
                className="animate-spin"
                aria-hidden="true"
              />
            ) : (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#FACC15] text-[#0F172A]">
                <ArrowUpRight size={13} aria-hidden="true" />
              </span>
            )}
            {isSubmitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#475569]">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#059669] transition hover:text-[#047857] hover:underline"
          >
            Sign in
          </Link>
        </p>

        <div className="mt-5 flex items-center justify-center gap-2 border-t border-[#E0F2FE] pt-4 text-xs text-[#475569]">
          <ShieldCheck
            size={14}
            className="text-[#059669]"
            aria-hidden="true"
          />
          <span>Secured with HttpOnly JWT &amp; CSRF protection</span>
        </div>
      </div>
    </AuthLayout>
  );
}
