import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  ArrowLeftRight,
  Plus,
  ReceiptText,
  Scale,
  Search,
  Trash2,
  UserMinus,
  UserPlus,
  UsersRound,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { groupService } from '../services/groupService';
import { expenseService } from '../services/expenseService';
import { balanceService } from '../services/balanceService';
import { memberService } from '../services/memberService';
import {
  addMemberSchema,
  type AddMemberFormData,
} from '../schemas/groupSchema';
import type { GroupResponse } from '../types/group';
import type { ExpenseResponse } from '../types/expense';
import type { BalanceResponse, DebtResponse } from '../types/balance';
import type { MemberResponse } from '../types/member';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import { getErrorMessage } from '../utils/getErrorMessage';
import { SkeletonBlock } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import ConfirmDialog from '../components/common/ConfirmDialog';

const darkCard =
  'rounded-3xl border border-white/85 bg-[#FFFFFF]/95 backdrop-blur-sm shadow-[0_14px_34px_-14px_rgba(14,116,144,0.16)]';

export default function GroupDetailsPage() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const numericGroupId = Number(groupId);

  const [group, setGroup] = useState<GroupResponse | null>(null);
  const [expenses, setExpenses] = useState<ExpenseResponse[]>([]);
  const [balances, setBalances] = useState<BalanceResponse[]>([]);
  const [debts, setDebts] = useState<DebtResponse[]>([]);
  const [myMembers, setMyMembers] = useState<MemberResponse[]>([]);
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [loading, setLoading] = useState(true);
  const [addingMember, setAddingMember] = useState(false);
  const [confirmDeleteGroup, setConfirmDeleteGroup] = useState(false);
  const [deletingGroup, setDeletingGroup] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState<MemberResponse | null>(
    null
  );
  const [removingMember, setRemovingMember] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddMemberFormData>({
    resolver: zodResolver(addMemberSchema),
  });

  const fetchGroupData = useCallback(async () => {
    if (!Number.isFinite(numericGroupId)) return;
    const [
      loadedGroup,
      loadedExpenses,
      loadedBalances,
      loadedDebts,
      loadedMembers,
    ] = await Promise.all([
      groupService.getGroup(numericGroupId),
      expenseService.getExpenses(numericGroupId),
      balanceService.getBalances(numericGroupId),
      balanceService.getDebts(numericGroupId),
      memberService.getMyMembers(),
    ]);
    setGroup(loadedGroup);
    setExpenses(loadedExpenses);
    setBalances(loadedBalances);
    setDebts(loadedDebts);
    setMyMembers(loadedMembers);
  }, [numericGroupId]);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        await fetchGroupData();
      } catch (error) {
        if (active) toast.error(getErrorMessage(error));
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [fetchGroupData]);

  const existingMemberIds = useMemo(
    () => new Set((group?.members ?? []).map((m) => m.id)),
    [group?.members]
  );

  const availableMembers = useMemo(
    () => myMembers.filter((m) => !existingMemberIds.has(m.id)),
    [myMembers, existingMemberIds]
  );

  const onAddSelectedMember = async () => {
    if (!group || !selectedMemberId) return;
    const memberId = Number(selectedMemberId);
    if (existingMemberIds.has(memberId)) {
      toast.error('Participant is already a group member');
      return;
    }
    setAddingMember(true);
    try {
      await groupService.addMember(group.id, { memberId });
      toast.success('Participant added to group');
      setSelectedMemberId('');
      await fetchGroupData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setAddingMember(false);
    }
  };

  const onAddByEmail = async (data: AddMemberFormData) => {
    if (!group) return;
    const email = data.email.trim().toLowerCase();
    if (group.members.some((m) => m.email.toLowerCase() === email)) {
      toast.error('Participant is already a group member');
      return;
    }
    setAddingMember(true);
    try {
      const found = await memberService.findByEmail(email);
      await groupService.addMember(group.id, { memberId: found.id });
      toast.success(`${found.name} added to group`);
      reset();
      await fetchGroupData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setAddingMember(false);
    }
  };

  const handleDeleteGroup = async () => {
    if (!group) return;
    setDeletingGroup(true);
    try {
      await groupService.deleteGroup(group.id);
      toast.success('Group deleted successfully');
      navigate('/groups', { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setDeletingGroup(false);
      setConfirmDeleteGroup(false);
    }
  };

  const handleRemoveMember = async () => {
    if (!group || !memberToRemove) return;
    setRemovingMember(true);
    try {
      await groupService.removeMember(group.id, memberToRemove.id);
      toast.success(`${memberToRemove.name} removed from group`);
      setMemberToRemove(null);
      await fetchGroupData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setRemovingMember(false);
    }
  };

  if (loading) {
    return (
      <div
        className="mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6 lg:px-8"
        role="status"
        aria-label="Loading group details"
      >
        <SkeletonBlock className="h-32 w-full rounded-2xl" />
        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <SkeletonBlock className="h-72 w-full rounded-2xl" />
          <SkeletonBlock className="h-72 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!group) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-12">
        <EmptyState
          icon={UsersRound}
          title="Group not found"
          description="This group may not exist or you may not have access to it."
          action={
            <Link
              to="/groups"
              className="inline-flex items-center gap-2 rounded-full bg-[#059669] px-4 py-2 text-sm font-semibold text-white hover:bg-[#047857]"
            >
              Back to Groups
            </Link>
          }
        />
      </section>
    );
  }

  const isCreator = user?.id === group.createdById;

  const maxAbsBalance = Math.max(
    1,
    ...balances.map((b) => Math.abs(Number(b.netBalance)))
  );

  return (
    <section className="animate-page-enter px-4 py-7 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <Link
          to="/groups"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#475569] transition hover:text-[#059669]"
        >
          <ArrowLeft size={16} /> All Groups
        </Link>

        {/* Group header */}
        <header
          className={`${darkCard} flex flex-wrap items-start justify-between gap-4 p-6`}
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#059669]">
              Group Workspace
            </p>
            <h1 className="font-display mt-1 text-3xl font-bold text-[#0F172A]">
              {group.name}
            </h1>
            <p className="mt-1 text-sm text-[#475569]">
              {group.description || 'No description added.'}
            </p>
            <p className="mt-2 text-xs text-[#475569]/80">
              Created by {group.createdByName} · {formatDateTime(group.createdAt)}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              to={`/groups/${group.id}/settlements`}
              className="inline-flex items-center gap-2 rounded-full border border-[#E0F2FE] bg-[#F0F9FF]/70 px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition duration-150 hover:border-[#059669] hover:text-[#059669] active:scale-[0.98]"
            >
              <ArrowLeftRight size={16} /> Settlements
            </Link>
            <Link
              to={`/groups/${group.id}/expenses/new`}
              className="inline-flex items-center gap-2 rounded-full bg-[#059669] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#059669]/20 transition duration-150 hover:bg-[#047857] active:scale-[0.98]"
            >
              <Plus size={16} /> Add Expense
            </Link>
            {isCreator && (
              <Button
                variant="danger"
                onClick={() => setConfirmDeleteGroup(true)}
              >
                <Trash2 size={16} aria-hidden="true" />
                Delete Group
              </Button>
            )}
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          {/* Left column: Balances + Expense History */}
          <div className="space-y-6">
            <section className={`${darkCard} p-6`}>
              <div className="flex items-center gap-2">
                <Scale size={19} className="text-[#059669]" />
                <h2 className="font-display text-lg font-bold text-[#0F172A]">
                  Member Balances
                </h2>
              </div>

              <div className="mt-4 space-y-3">
                {balances.map((b) => {
                  const net = Number(b.netBalance);
                  const barWidth = Math.min(
                    100,
                    Math.round((Math.abs(net) / maxAbsBalance) * 100)
                  );
                  return (
                    <div
                      key={b.memberId}
                      className="rounded-xl border border-[#E0F2FE] bg-[#F0F9FF]/70 p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="font-semibold text-[#0F172A]">
                            {b.memberName}
                            {b.linkedUserId === user?.id && (
                              <span className="ml-2 rounded-full bg-[#D1FAE5] px-2 py-0.5 text-[11px] font-bold text-[#059669] ring-1 ring-[#059669]/20">
                                You
                              </span>
                            )}
                            {b.guest && (
                              <span className="ml-2 rounded-full bg-[#FFFFFF] px-2 py-0.5 text-[11px] font-semibold text-[#475569] ring-1 ring-[#E2E8F0]">
                                Guest
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-[#475569]">
                            Paid {formatCurrency(b.totalPaid)} · Share{' '}
                            {formatCurrency(b.totalShare)}
                          </p>
                        </div>
                        <span
                          className={`text-sm font-bold ${
                            net > 0
                              ? 'text-[#16A34A]'
                              : net < 0
                                ? 'text-[#DC2626]'
                                : 'text-[#475569]'
                          }`}
                        >
                          {net > 0
                            ? `Gets back ${formatCurrency(net)}`
                            : net < 0
                              ? `Owes ${formatCurrency(Math.abs(net))}`
                              : 'Settled'}
                        </span>
                      </div>

                      {net !== 0 && (
                        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#E0F2FE]">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              net > 0 ? 'bg-[#16A34A]' : 'bg-[#DC2626]'
                            }`}
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Expense history */}
            <section className={`${darkCard} p-6`}>
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-[#0F172A]">
                  Expense History
                </h2>
                <span className="text-xs font-semibold text-[#475569]">
                  {expenses.length} item{expenses.length === 1 ? '' : 's'}
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {expenses.length > 0 ? (
                  expenses.map((expense) => (
                    <article
                      key={expense.id}
                      className="rounded-xl border border-[#E0F2FE] bg-[#F0F9FF]/70 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <p className="font-semibold text-[#0F172A]">
                            {expense.description}
                          </p>
                          <p className="mt-0.5 text-xs text-[#475569]">
                            Paid by{' '}
                            <strong className="text-[#0F172A]">
                              {expense.paidByName}
                            </strong>{' '}
                            · {formatDateTime(expense.createdAt)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-[#0F172A]">
                            {formatCurrency(expense.amount)}
                          </p>
                          <span className="mt-0.5 inline-block rounded-full bg-[#D1FAE5] px-2.5 py-0.5 text-[11px] font-semibold text-[#059669] ring-1 ring-[#059669]/20">
                            {expense.splitType}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2 border-t border-[#CBD5E1] pt-2.5">
                        {expense.splits.map((s) => (
                          <span
                            key={s.memberId}
                            className="rounded-lg bg-[#FFFFFF] px-2.5 py-1 text-xs text-[#475569] ring-1 ring-[#E2E8F0]"
                          >
                            {s.memberName}:{' '}
                            <strong className="text-[#0F172A]">
                              {formatCurrency(s.amount)}
                            </strong>
                          </span>
                        ))}
                      </div>
                    </article>
                  ))
                ) : (
                  <EmptyState
                    icon={ReceiptText}
                    title="No expenses yet"
                    description="Add an expense to start tracking splits and balances."
                    action={
                      <Link
                        to={`/groups/${group.id}/expenses/new`}
                        className="inline-flex items-center gap-2 rounded-full bg-[#059669] px-4 py-2 text-sm font-semibold text-white hover:bg-[#047857]"
                      >
                        <Plus size={16} /> Add Expense
                      </Link>
                    }
                  />
                )}
              </div>
            </section>
          </div>

          {/* Right column: Simplified Debts + Group Members */}
          <aside className="space-y-6">
            <section className={`${darkCard} p-6`}>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-[#0F172A]">
                  Simplified Debts
                </h2>
                <Link
                  to={`/groups/${group.id}/settlements`}
                  className="text-xs font-bold text-[#059669] hover:underline"
                >
                  Settle up →
                </Link>
              </div>

              <div className="mt-4 space-y-3">
                {debts.length > 0 ? (
                  debts.map((debt, idx) => (
                    <div
                      key={`${debt.fromMemberId}-${debt.toMemberId}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-[#E0F2FE] bg-[#F0F9FF]/70 p-3.5 text-sm"
                    >
                      <span className="text-[#475569]">
                        <strong className="text-[#0F172A]">
                          {debt.fromMemberName}
                        </strong>{' '}
                        owes{' '}
                        <strong className="text-[#0F172A]">
                          {debt.toMemberName}
                        </strong>
                      </span>
                      <span className="shrink-0 font-bold text-[#059669]">
                        {formatCurrency(debt.amount)}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="rounded-xl border border-[#059669]/30 bg-[#D1FAE5]/60 p-4 text-sm font-medium text-[#059669]">
                    All balances in this group are settled.
                  </p>
                )}
              </div>
            </section>

            {/* Members + Any authenticated member can add participants */}
            <section className={`${darkCard} p-6`}>
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-bold text-[#0F172A]">
                  Members ({group.members.length})
                </h2>
                <Link
                  to="/members"
                  className="text-xs font-semibold text-[#059669] hover:underline"
                >
                  + Register New Member
                </Link>
              </div>

              <div className="mt-4 space-y-4 rounded-xl border border-[#E0F2FE] bg-[#F0F9FF]/70 p-4">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#059669]">
                  <UserPlus size={14} /> Add Participant
                </div>

                {/* Select from your registered members */}
                <div className="space-y-2">
                  <label
                    htmlFor="select-member"
                    className="block text-xs font-medium text-[#475569]"
                  >
                    Select from your registered participants
                  </label>
                  <div className="flex gap-2">
                    <select
                      id="select-member"
                      value={selectedMemberId}
                      onChange={(e) => setSelectedMemberId(e.target.value)}
                      className="flex-1 rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-2 text-sm text-[#0F172A] outline-none focus:border-[#059669]"
                    >
                      <option value="">
                        {availableMembers.length > 0
                          ? 'Choose a participant...'
                          : 'No unadded participants'}
                      </option>
                      {availableMembers.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name} ({m.email})
                        </option>
                      ))}
                    </select>
                    <Button
                      type="button"
                      disabled={!selectedMemberId}
                      isLoading={addingMember}
                      onClick={() => void onAddSelectedMember()}
                    >
                      Add
                    </Button>
                  </div>
                </div>

                {/* Or search by exact registered email */}
                <form
                  onSubmit={handleSubmit(onAddByEmail)}
                  className="space-y-2 border-t border-[#CBD5E1] pt-3"
                >
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#475569]">
                    <Search size={13} /> Or add by exact registered email
                  </div>
                  <Input
                    label="Participant Email"
                    type="email"
                    placeholder="participant@example.com"
                    error={errors.email?.message}
                    {...register('email')}
                  />
                  <Button
                    type="submit"
                    variant="outline"
                    isLoading={addingMember}
                    className="w-full"
                  >
                    Add Member by Email
                  </Button>
                </form>
              </div>

              <div className="mt-4 space-y-2.5">
                {group.members.map((member, idx) => (
                  <div
                    key={member.id}
                    style={{ animationDelay: `${Math.min(idx * 45, 360)}ms` }}
                    className="animate-slide-in-item flex items-center justify-between gap-3 rounded-xl border border-[#E0F2FE] bg-[#F0F9FF]/70 p-3 transition duration-200 hover:-translate-y-0.5 hover:border-[#059669]/50 hover:shadow-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#0F172A]">
                        {member.name}
                      </p>
                      <p className="truncate text-xs text-[#475569]">
                        {member.email}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      {member.guest && (
                        <span className="rounded-full bg-[#FFFFFF] px-2.5 py-0.5 text-[11px] font-semibold text-[#475569] ring-1 ring-[#E2E8F0]">
                          Guest
                        </span>
                      )}
                      {member.linkedUserId === group.createdById && (
                        <span className="rounded-full bg-[#D1FAE5] px-2.5 py-0.5 text-[11px] font-bold text-[#059669] ring-1 ring-[#059669]/20">
                          Creator
                        </span>
                      )}
                      {isCreator && member.linkedUserId !== group.createdById && (
                        <button
                          type="button"
                          onClick={() => setMemberToRemove(member)}
                          aria-label={`Remove ${member.name}`}
                          title={`Remove ${member.name}`}
                          className="rounded-lg border border-[#DC2626]/35 bg-[#DC2626]/10 p-1.5 text-[#DC2626] transition hover:bg-[#DC2626]/15"
                        >
                          <UserMinus size={14} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDeleteGroup}
        title="Delete Group"
        description={`Permanently delete "${group.name}"? This is only allowed when there are no outstanding debts or financial history.`}
        confirmLabel="Delete Group"
        isLoading={deletingGroup}
        onConfirm={handleDeleteGroup}
        onCancel={() => setConfirmDeleteGroup(false)}
      />

      <ConfirmDialog
        open={memberToRemove !== null}
        title="Remove Group Member"
        description={
          memberToRemove
            ? `Remove ${memberToRemove.name} from "${group.name}"? Members with outstanding balances cannot be removed. Historical expenses and settlements remain preserved.`
            : ''
        }
        confirmLabel="Remove Member"
        isLoading={removingMember}
        onConfirm={handleRemoveMember}
        onCancel={() => setMemberToRemove(null)}
      />
    </section>
  );
}
