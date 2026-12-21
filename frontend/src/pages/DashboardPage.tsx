import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  CircleDollarSign,
  Plus,
  ReceiptText,
  Scale,
  UsersRound,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { groupService } from '../services/groupService';
import { balanceService } from '../services/balanceService';
import { expenseService } from '../services/expenseService';
import type { DashboardSummary, GroupBalanceSummary } from '../types/balance';
import type { ExpenseResponse } from '../types/expense';
import type { GroupResponse } from '../types/group';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import { getErrorMessage } from '../utils/getErrorMessage';
import { DashboardSkeleton } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';

const darkCard =
  'rounded-3xl border border-white/85 bg-[#FFFFFF]/95 backdrop-blur-sm shadow-[0_14px_34px_-14px_rgba(14,116,144,0.16)]';

export default function DashboardPage() {
  const { user } = useAuth();
  const [groups, setGroups] = useState<GroupResponse[]>([]);
  const [expenses, setExpenses] = useState<ExpenseResponse[]>([]);
  const [summary, setSummary] = useState<DashboardSummary>({
    totalOwed: 0,
    totalReceivable: 0,
    netBalance: 0,
    groupBalances: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        const myGroups = await groupService.getMyGroups();
        if (!active) return;
        setGroups(myGroups);

        if (myGroups.length === 0) {
          setExpenses([]);
          setSummary({
            totalOwed: 0,
            totalReceivable: 0,
            netBalance: 0,
            groupBalances: [],
          });
          return;
        }

        const [balanceLists, expenseLists] = await Promise.all([
          Promise.all(myGroups.map((g) => balanceService.getBalances(g.id))),
          Promise.all(myGroups.map((g) => expenseService.getExpenses(g.id))),
        ]);

        if (!active) return;

        let totalOwed = 0;
        let totalReceivable = 0;
        const groupBalances: GroupBalanceSummary[] = myGroups.map((group, idx) => {
          const myBalance = balanceLists[idx].find(
            (b) => b.linkedUserId === user?.id
          );
          const net = Number(myBalance?.netBalance ?? 0);
          if (net < 0) {
            totalOwed += Math.abs(net);
          } else if (net > 0) {
            totalReceivable += net;
          }
          return {
            groupId: group.id,
            groupName: group.name,
            netBalance: net,
          };
        });

        setSummary({
          totalOwed,
          totalReceivable,
          netBalance: totalReceivable - totalOwed,
          groupBalances,
        });
        setExpenses(expenseLists.flat());
      } catch (error) {
        if (active) {
          toast.error(getErrorMessage(error));
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadDashboard();
    return () => {
      active = false;
    };
  }, [user?.id]);

  const groupNameMap = useMemo(
    () => new Map(groups.map((g) => [g.id, g.name])),
    [groups]
  );

  const totalGroupExpenses = useMemo(
    () => expenses.reduce((sum, exp) => sum + Number(exp.amount), 0),
    [expenses]
  );

  const recentExpenses = useMemo(
    () =>
      [...expenses]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        .slice(0, 6),
    [expenses]
  );

  if (loading) {
    return <DashboardSkeleton />;
  }

  const summaryCards = [
    {
      title: 'Total Group Expenses',
      amount: formatCurrency(totalGroupExpenses),
      icon: CircleDollarSign,
      iconStyle: 'bg-[#D1FAE5] text-[#059669] ring-1 ring-[#059669]/20',
      valueStyle: 'text-[#0F172A]',
      detail: `Across ${groups.length} group${groups.length === 1 ? '' : 's'}`,
    },
    {
      title: 'You Owe',
      amount: formatCurrency(summary.totalOwed),
      icon: ArrowUpRight,
      iconStyle: 'bg-[#DC2626]/10 text-[#DC2626] ring-1 ring-[#DC2626]/30',
      valueStyle: 'text-[#DC2626]',
      detail: 'Total payable across groups',
    },
    {
      title: 'You Are Owed',
      amount: formatCurrency(summary.totalReceivable),
      icon: ArrowDownLeft,
      iconStyle: 'bg-[#D1FAE5] text-[#059669] ring-1 ring-[#059669]/20',
      valueStyle: 'text-[#16A34A]',
      detail: 'Total receivable across groups',
    },
    {
      title: 'Net Balance',
      amount: `${summary.netBalance >= 0 ? '+' : '-'}${formatCurrency(
        Math.abs(summary.netBalance)
      )}`,
      icon: Scale,
      iconStyle:
        summary.netBalance >= 0
          ? 'bg-[#D1FAE5] text-[#059669] ring-1 ring-[#059669]/20'
          : 'bg-[#DC2626]/10 text-[#DC2626] ring-1 ring-[#DC2626]/30',
      valueStyle:
        summary.netBalance >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]',
      detail:
        summary.netBalance > 0
          ? 'Overall in your favour'
          : summary.netBalance < 0
            ? 'Overall you owe others'
            : 'All settled up',
    },
  ];

  return (
    <section className="animate-page-enter px-4 py-7 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#059669]">
              Overview
            </p>
            <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-[#0F172A]">
              Dashboard
            </h1>
            <p className="mt-1 text-sm text-[#475569]">
              Live summary of your group expenses, balances, and settlements.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/groups"
              className="inline-flex items-center gap-2 rounded-full border border-[#CBD5E1] bg-[#FFFFFF] px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition duration-150 hover:border-[#059669] hover:text-[#059669] active:scale-[0.98]"
            >
              <UsersRound size={16} /> View Groups
            </Link>
            <Link
              to="/groups/new"
              className="inline-flex items-center gap-2 rounded-full bg-[#059669] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#059669]/20 transition duration-150 hover:bg-[#047857] active:scale-[0.98]"
            >
              <Plus size={16} /> Create Group
            </Link>
          </div>
        </header>

        {/* Staggered financial summary cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {summaryCards.map(
            (
              { title, amount, icon: Icon, iconStyle, valueStyle, detail },
              idx
            ) => (
              <article
                key={title}
                style={{ animationDelay: `${idx * 60}ms` }}
                className={`${darkCard} animate-card-enter p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#059669]/60 hover:shadow-[0_0_24px_rgba(5,150,105,0.08)]`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-[#475569]">
                      {title}
                    </p>
                    <p
                      className={`mt-2 text-2xl font-extrabold tracking-tight ${valueStyle}`}
                    >
                      {amount}
                    </p>
                  </div>
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconStyle}`}
                  >
                    <Icon size={20} aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-3 text-xs text-[#475569]/80">{detail}</p>
              </article>
            )
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          {/* Recent expenses */}
          <section className={`${darkCard} p-6`}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0F172A]">
                  Recent Expenses
                </h2>
                <p className="text-xs text-[#475569]">
                  Latest shared bills across your groups
                </p>
              </div>
              <Link
                to="/groups"
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#059669] hover:underline"
              >
                All groups <ArrowRight size={15} />
              </Link>
            </div>

            <div className="mt-5 space-y-3">
              {recentExpenses.length > 0 ? (
                recentExpenses.map((expense) => (
                  <Link
                    key={expense.id}
                    to={`/groups/${expense.groupId}`}
                    className="flex items-center justify-between gap-4 rounded-xl border border-[#E0F2FE] bg-[#F0F9FF]/70 p-4 transition duration-150 hover:border-[#059669]/60 hover:bg-[#F8FAFC]"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#0F172A]">
                        {expense.description}
                      </p>
                      <p className="mt-0.5 text-xs text-[#475569]">
                        {groupNameMap.get(expense.groupId) || 'Group'} · Paid by{' '}
                        <span className="font-medium text-[#0F172A]">
                          {expense.paidByName}
                        </span>{' '}
                        · {formatDateTime(expense.createdAt)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-bold text-[#0F172A]">
                        {formatCurrency(expense.amount)}
                      </p>
                      <span className="mt-0.5 inline-block rounded-full bg-[#D1FAE5] px-2.5 py-0.5 text-[11px] font-semibold text-[#059669] ring-1 ring-[#059669]/20">
                        {expense.splitType}
                      </span>
                    </div>
                  </Link>
                ))
              ) : (
                <EmptyState
                  icon={ReceiptText}
                  title="No expenses recorded yet"
                  description="Open a group and add your first shared expense."
                  action={
                    <Link
                      to="/groups"
                      className="inline-flex items-center gap-2 rounded-full bg-[#059669] px-4 py-2 text-sm font-semibold text-white hover:bg-[#047857]"
                    >
                      Go to Groups
                    </Link>
                  }
                />
              )}
            </div>
          </section>

          {/* Group balances */}
          <section className={`${darkCard} p-6`}>
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              Group Balances
            </h2>
            <p className="text-xs text-[#475569]">
              Your net standing per group
            </p>

            <div className="mt-5 space-y-3">
              {summary.groupBalances.length > 0 ? (
                summary.groupBalances.map((gb) => (
                  <Link
                    key={gb.groupId}
                    to={`/groups/${gb.groupId}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#E0F2FE] bg-[#F0F9FF]/70 p-4 transition duration-150 hover:border-[#059669]/60 hover:bg-[#F8FAFC]"
                  >
                    <span className="truncate font-semibold text-[#0F172A]">
                      {gb.groupName}
                    </span>
                    <span
                      className={`shrink-0 text-sm font-bold ${
                        gb.netBalance > 0
                          ? 'text-[#16A34A]'
                          : gb.netBalance < 0
                            ? 'text-[#DC2626]'
                            : 'text-[#475569]'
                      }`}
                    >
                      {gb.netBalance > 0
                        ? `+${formatCurrency(gb.netBalance)}`
                        : gb.netBalance < 0
                          ? `-${formatCurrency(Math.abs(gb.netBalance))}`
                          : 'Settled'}
                    </span>
                  </Link>
                ))
              ) : (
                <EmptyState
                  icon={UsersRound}
                  title="No groups yet"
                  description="Create a group to start splitting expenses."
                  action={
                    <Link
                      to="/groups/new"
                      className="inline-flex items-center gap-2 rounded-full bg-[#059669] px-4 py-2 text-sm font-semibold text-white hover:bg-[#047857]"
                    >
                      <Plus size={16} /> Create Group
                    </Link>
                  }
                />
              )}
            </div>
          </section>
        </div>
      </div>
    </section>
  );
}
