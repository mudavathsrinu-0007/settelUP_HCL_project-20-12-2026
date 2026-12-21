import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  CircleDollarSign,
  ReceiptText,
  ShieldCheck,
  UsersRound,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const highlights = [
  {
    icon: UsersRound,
    title: 'Shared Group Ledgers',
    description:
      'Create trip, flatmate, or event groups and invite registered SettleUp members by email.',
  },
  {
    icon: ReceiptText,
    title: 'Flexible Expense Splitting',
    description:
      'Split bills equally, by exact rupee amounts, or by custom percentages with instant validation.',
  },
  {
    icon: ShieldCheck,
    title: 'Simplified Settlements',
    description:
      'Minimize repayment transfers automatically and track partial or full settlements in real time.',
  },
];

export default function HomePage() {
  const { user, isAuthenticated, isLoading } = useAuth();

  return (
    <section className="bg-slate-50">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Group Expense Splitter &amp; Settlement Tracker
          </p>

          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
            Share expenses cleanly.
            <span className="block text-emerald-600">Settle debts in fewer steps.</span>
          </h1>

          <p className="mt-5 text-lg leading-relaxed text-slate-600">
            Track group spending, calculate exact balances, and simplify who
            owes whom — all backed by transactional precision.
          </p>

          {!isLoading && (
            <div className="mt-8">
              {isAuthenticated ? (
                <div className="rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-medium text-emerald-700">
                        Signed in as {user?.role}
                      </p>
                      <h2 className="mt-1 text-xl font-bold text-slate-900">
                        Welcome back, {user?.name}
                      </h2>
                      <p className="text-sm text-slate-500">{user?.email}</p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <Link
                        to="/dashboard"
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
                      >
                        Open Dashboard <ArrowRight size={16} />
                      </Link>
                      {user?.role === 'ADMIN' && (
                        <Link
                          to="/admin"
                          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:border-emerald-300 hover:text-emerald-700"
                        >
                          Admin Console
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition hover:bg-emerald-700"
                  >
                    Get Started <ArrowRight size={17} />
                  </Link>
                  <Link
                    to="/login"
                    className="rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-bold text-slate-700 transition hover:border-emerald-300 hover:text-emerald-700"
                  >
                    Sign in
                  </Link>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Product preview card */}
        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute -inset-4 rounded-3xl bg-emerald-100/60 blur-2xl"
          />
          <div className="relative rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Sample Ledger
                </p>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  Goa Weekend Trip
                </p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                4 members
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 py-5">
              <div className="rounded-2xl bg-slate-50 p-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <CircleDollarSign size={18} />
                </span>
                <p className="mt-3 text-xs font-semibold text-slate-500">
                  Group expenses
                </p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">
                  ₹24,850.00
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <ArrowUpRight size={18} />
                </span>
                <p className="mt-3 text-xs font-semibold text-slate-500">
                  Net receivable
                </p>
                <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                  +₹1,250.00
                </p>
              </div>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between rounded-xl border border-slate-100 px-3.5 py-2.5">
                <span className="font-medium text-slate-700">
                  Villa booking (Equal split)
                </span>
                <span className="font-bold text-slate-900">₹16,000.00</span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-slate-100 px-3.5 py-2.5">
                <span className="flex items-center gap-2 font-medium text-emerald-700">
                  <CheckCircle2 size={16} /> Simplified to 2 settlements
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  Ready to settle
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <div className="grid gap-6 md:grid-cols-3">
          {highlights.map(({ icon: Icon, title, description }) => (
            <article
              key={title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Icon size={22} aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-lg font-bold text-slate-900">{title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
