import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import {
  ArrowLeftRight,
  Leaf,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  UsersRound,
  Wallet,
} from 'lucide-react';

interface AuthLayoutProps {
  children: ReactNode;
}

const workflowCapabilities = [
  {
    icon: UsersRound,
    title: 'Shared Groups & Members',
    description: 'Organize trips, households, and events with registered participants.',
    badge: 'Group Tracking',
  },
  {
    icon: ReceiptText,
    title: 'Equal, Exact & Percentage',
    description: 'Split bills fairly with automated BigDecimal rounding precision.',
    badge: '3 Split Modes',
  },
  {
    icon: ArrowLeftRight,
    title: 'Simplified Repayments',
    description: 'Calculate minimal settlement transfers and record repayments.',
    badge: 'Zero-Sum Checked',
  },
];

/**
 * Sky-blue nature-inspired SaaS split-screen layout scoped to authentication pages.
 * Uses non-financial workflow previews only on public routes.
 */
export default function AuthLayout({ children }: AuthLayoutProps) {
  const pillNavClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-full px-4 py-1.5 text-xs font-semibold transition-all duration-150 ${
      isActive
        ? 'bg-[#0F172A] text-white shadow-xs'
        : 'text-[#475569] hover:text-[#0F172A]'
    }`;

  return (
    <section className="animate-page-enter relative min-h-[calc(100vh-4rem)] w-full overflow-hidden px-4 py-6 text-[#0F172A] sm:px-8 lg:px-12 lg:py-8">
      {/* Subtle sky cloud & sunlight ambient accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-white/45 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-8 top-16 h-64 w-64 rounded-full bg-[#FEF9C3]/40 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-6xl">
        {/* Top floating pill bar */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/80 bg-[#FFFFFF]/95 px-4 py-2 shadow-sm shadow-sky-900/5 backdrop-blur-sm">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#D1FAE5] text-[#059669]">
              <Wallet size={17} aria-hidden="true" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight text-[#0F172A]">
              Settle<span className="text-[#059669]">Up</span>
            </span>
          </div>

          <div className="inline-flex items-center gap-1 rounded-full border border-white/80 bg-[#FFFFFF]/95 p-1 shadow-sm shadow-sky-900/5 backdrop-blur-sm">
            <NavLink to="/login" className={pillNavClass}>
              Sign In
            </NavLink>
            <NavLink to="/register" className={pillNavClass}>
              Register
            </NavLink>
          </div>
        </div>

        {/* Split-screen content */}
        <div className="grid items-center gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
          {/* Left sky-blue hero & non-financial floating workflow cards */}
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#FACC15]/50 bg-[#FEF9C3]/90 px-3.5 py-1 text-xs font-semibold text-[#854D0E] shadow-xs">
              <Sparkles size={13} aria-hidden="true" />
              <span>Calm, clear group expense tracking</span>
            </div>

            <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight text-[#0F172A] sm:text-5xl">
              Split bills{' '}
              <span className="inline-flex items-center justify-center rounded-full bg-[#D1FAE5] px-2.5 py-1 align-middle text-[#059669]">
                <Leaf size={24} aria-hidden="true" />
              </span>{' '}
              with clarity &amp; settle effortlessly.
            </h1>

            <p className="max-w-lg text-sm leading-relaxed text-[#475569] sm:text-base">
              Keep every shared trip, apartment bill, and group outing organized
              in one serene workspace with transparent balance tracking.
            </p>

            {/* Floating white workflow preview cards (non-financial) */}
            <div className="hidden gap-4 pt-2 sm:grid sm:grid-cols-2">
              {workflowCapabilities.slice(0, 2).map(
                ({ icon: Icon, title, description, badge }, idx) => (
                  <article
                    key={title}
                    style={{ animationDelay: `${idx * 70}ms` }}
                    className="animate-card-enter rounded-3xl border border-white/85 bg-[#FFFFFF]/95 p-5 shadow-[0_14px_34px_-14px_rgba(14,116,144,0.18)] backdrop-blur-sm transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_40px_-14px_rgba(14,116,144,0.24)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#D1FAE5] text-[#059669]">
                        <Icon size={17} aria-hidden="true" />
                      </span>
                      <span className="rounded-full bg-[#FEF9C3] px-2.5 py-0.5 text-[11px] font-semibold text-[#854D0E]">
                        {badge}
                      </span>
                    </div>
                    <h2 className="font-display mt-3.5 text-base font-bold text-[#0F172A]">
                      {title}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                      {description}
                    </p>
                  </article>
                )
              )}

              <article
                style={{ animationDelay: '140ms' }}
                className="animate-card-enter col-span-2 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-white/85 bg-[#FFFFFF]/95 p-5 shadow-[0_14px_34px_-14px_rgba(14,116,144,0.18)] backdrop-blur-sm transition duration-200 hover:-translate-y-1"
              >
                <div className="flex items-center gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FEF9C3] text-[#854D0E]">
                    <ArrowLeftRight size={18} aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#059669]">
                      Workflow Preview
                    </p>
                    <h2 className="font-display text-base font-bold text-[#0F172A]">
                      {workflowCapabilities[2].title}
                    </h2>
                    <p className="text-xs text-[#475569]">
                      {workflowCapabilities[2].description}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-[#D1FAE5] px-3 py-1 text-xs font-semibold text-[#059669]">
                  {workflowCapabilities[2].badge}
                </span>
              </article>
            </div>

            <p className="hidden items-center gap-2 text-xs text-[#475569] lg:flex">
              <ShieldCheck
                size={15}
                className="text-[#059669]"
                aria-hidden="true"
              />
              HttpOnly JWT cookies &amp; CSRF protection enabled
            </p>
          </div>

          {/* Right floating white authentication card */}
          <div className="flex justify-center lg:justify-end">
            <div className="animate-form-enter w-full max-w-md rounded-[28px] border border-white/90 bg-[#FFFFFF]/95 p-6 shadow-[0_20px_50px_-15px_rgba(14,116,144,0.22)] backdrop-blur-sm sm:p-8">
              {children}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
