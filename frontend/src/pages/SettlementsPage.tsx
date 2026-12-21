import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { ArrowLeft, ArrowLeftRight, CheckCircle2, History } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import {
  settlementSchema,
  type SettlementFormData,
} from '../schemas/settlementSchema';
import { groupService } from '../services/groupService';
import { settlementService } from '../services/settlementService';
import { balanceService } from '../services/balanceService';
import type { GroupResponse } from '../types/group';
import type { DebtResponse } from '../types/balance';
import type { SettlementResponse } from '../types/settlement';
import { formatCurrency, formatDateTime } from '../utils/formatters';
import { getErrorMessage } from '../utils/getErrorMessage';
import { SkeletonBlock } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import ConfirmDialog from '../components/common/ConfirmDialog';

const darkCard =
  'rounded-3xl border border-white/85 bg-[#FFFFFF]/95 backdrop-blur-sm shadow-[0_14px_34px_-14px_rgba(14,116,144,0.16)]';

export default function SettlementsPage() {
  const { groupId } = useParams();
  const { user } = useAuth();
  const numericGroupId = Number(groupId);

  const [group, setGroup] = useState<GroupResponse | null>(null);
  const [history, setHistory] = useState<SettlementResponse[]>([]);
  const [debts, setDebts] = useState<DebtResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [lastRecordedId, setLastRecordedId] = useState<number | null>(null);
  const [pendingSettlement, setPendingSettlement] =
    useState<SettlementFormData | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<SettlementFormData>({
    resolver: zodResolver(settlementSchema),
  });

  const watchedPaidById = watch('paidById');

  const fetchSettlementData = useCallback(async () => {
    if (!Number.isFinite(numericGroupId)) return;
    const [loadedGroup, loadedHistory, loadedDebts] = await Promise.all([
      groupService.getGroup(numericGroupId),
      settlementService.getSettlements(numericGroupId),
      balanceService.getDebts(numericGroupId),
    ]);

    setGroup(loadedGroup);
    setHistory(loadedHistory);
    setDebts(loadedDebts);

    const myMember = loadedGroup.members.find(
      (m) => m.linkedUserId === user?.id
    );
    if (myMember) {
      setValue('paidById', String(myMember.id));
    }
    const firstRecipient = loadedGroup.members.find(
      (m) => m.id !== myMember?.id
    );
    if (firstRecipient) {
      setValue('paidToId', String(firstRecipient.id));
    }
  }, [numericGroupId, setValue, user?.id]);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        await fetchSettlementData();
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
  }, [fetchSettlementData]);

  const applyDebtSuggestion = (debt: DebtResponse) => {
    if (!debt.fromGuest && debt.fromLinkedUserId !== user?.id) {
      toast.error('Only the linked account holder can record their own repayment');
      return;
    }
    setValue('paidById', String(debt.fromMemberId));
    setValue('paidToId', String(debt.toMemberId));
    setValue('amount', Number(debt.amount).toFixed(2));
  };

  const handleFormSubmit = (data: SettlementFormData) => {
    if (data.paidById === data.paidToId) {
      toast.error('Sender and receiver must be different');
      return;
    }
    setPendingSettlement(data);
  };

  const confirmSettlement = async () => {
    if (!group || !pendingSettlement) return;
    setSubmitting(true);
    try {
      const created = await settlementService.createSettlement(group.id, {
        paidById: Number(pendingSettlement.paidById),
        paidToId: Number(pendingSettlement.paidToId),
        amount: Number(pendingSettlement.amount),
      });
      setLastRecordedId(created.id);
      toast.success('Repayment recorded and balances updated');
      setPendingSettlement(null);
      reset({
        paidById: pendingSettlement.paidById,
        paidToId: pendingSettlement.paidToId,
        amount: '',
      });
      await fetchSettlementData();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div
        className="mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6 lg:px-8"
        role="status"
        aria-label="Loading settlements"
      >
        <SkeletonBlock className="h-14 w-64" />
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <SkeletonBlock className="h-72 w-full rounded-2xl" />
          <SkeletonBlock className="h-72 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!group) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-12 text-center">
        <p className="text-[#475569]">Group not found.</p>
        <Link
          to="/groups"
          className="mt-4 inline-block text-sm font-semibold text-[#059669] hover:underline"
        >
          Back to Groups
        </Link>
      </section>
    );
  }

  // Only the authenticated user's linked profile or guest participants can be selected as sender
  const allowedSenders = group.members.filter(
    (m) => m.linkedUserId === user?.id || m.guest
  );
  const recipientOptions = group.members.filter(
    (m) => String(m.id) !== watchedPaidById
  );
  const selectedSender = group.members.find(
    (m) => String(m.id) === pendingSettlement?.paidById
  );
  const selectedRecipient = group.members.find(
    (m) => String(m.id) === pendingSettlement?.paidToId
  );

  return (
    <section className="animate-page-enter px-4 py-7 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <Link
          to={`/groups/${group.id}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#475569] transition hover:text-[#059669]"
        >
          <ArrowLeft size={16} /> Back to {group.name}
        </Link>

        <header>
          <p className="text-xs font-bold uppercase tracking-widest text-[#059669]">
            Settlements
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold text-[#0F172A]">
            {group.name} — Repayments
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Review simplified debts and record partial or full repayments.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Left: Simplified Debts + History */}
          <div className="space-y-6">
            <section className={`${darkCard} p-6`}>
              <h2 className="font-display text-lg font-bold text-[#0F172A]">
                Simplified Debt Suggestions
              </h2>
              <p className="text-xs text-[#475569]">
                Click &ldquo;Settle&rdquo; on your own debt or a guest
                participant&apos;s debt to prefill a repayment.
              </p>

              <div className="mt-4 space-y-3">
                {debts.length > 0 ? (
                  debts.map((debt, index) => {
                    const canRecord =
                      debt.fromGuest || debt.fromLinkedUserId === user?.id;
                    return (
                      <div
                        key={`${debt.fromMemberId}-${debt.toMemberId}-${index}`}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E0F2FE] bg-[#F0F9FF]/70 p-4"
                      >
                        <div className="text-sm text-[#475569]">
                          <strong className="text-[#0F172A]">
                            {debt.fromMemberName}
                          </strong>
                          {debt.fromGuest && (
                            <span className="ml-1.5 rounded-full bg-[#FFFFFF] px-2 py-0.5 text-[10px] font-semibold text-[#475569] ring-1 ring-[#E2E8F0]">
                              Guest
                            </span>
                          )}{' '}
                          owes{' '}
                          <strong className="text-[#0F172A]">
                            {debt.toMemberName}
                          </strong>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-[#059669]">
                            {formatCurrency(debt.amount)}
                          </span>
                          {canRecord && (
                            <Button
                              variant="outline"
                              onClick={() => applyDebtSuggestion(debt)}
                              className="px-3 py-1.5 text-xs"
                            >
                              Settle
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <EmptyState
                    icon={CheckCircle2}
                    title="All settled up!"
                    description="There are no outstanding debts in this group."
                  />
                )}
              </div>
            </section>

            <section className={`${darkCard} p-6`}>
              <div className="flex items-center gap-2">
                <History size={18} className="text-[#059669]" />
                <h2 className="font-display text-lg font-bold text-[#0F172A]">
                  Settlement History
                </h2>
              </div>

              <div className="mt-4 space-y-3">
                {history.length > 0 ? (
                  history.map((item) => (
                    <div
                      key={item.id}
                      className={`flex items-center justify-between gap-3 rounded-xl border bg-[#F8FAFC] p-4 ${
                        item.id === lastRecordedId
                          ? 'animate-success-pop border-[#059669]/60'
                          : 'border-[#CBD5E1]'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#0F172A]">
                          {item.paidByName} paid {item.paidToName}
                        </p>
                        <p className="text-xs text-[#475569]">
                          {formatDateTime(item.createdAt)} · Recorded by{' '}
                          {item.recordedByName}
                        </p>
                      </div>
                      <span className="font-bold text-[#059669]">
                        {formatCurrency(item.amount)}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="rounded-xl border border-[#E0F2FE] bg-[#F0F9FF]/70 p-4 text-sm text-[#475569]">
                    No repayments recorded yet.
                  </p>
                )}
              </div>
            </section>
          </div>

          {/* Right: Record Repayment Form */}
          <form
            onSubmit={handleSubmit(handleFormSubmit)}
            className={`${darkCard} h-fit p-6`}
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D1FAE5] text-[#059669] ring-1 ring-[#059669]/20">
              <ArrowLeftRight size={20} aria-hidden="true" />
            </span>
            <h2 className="font-display mt-4 text-xl font-bold text-[#0F172A]">
              Record Repayment
            </h2>
            <p className="mt-1 text-xs text-[#475569]">
              Record your own repayment or a guest participant&apos;s repayment
              on their behalf.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="paidById"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A]"
                >
                  Paid By
                </label>
                <select
                  id="paidById"
                  {...register('paidById')}
                  className="w-full rounded-xl border border-[#E0F2FE] bg-[#F0F9FF]/70 px-3.5 py-2.5 text-sm text-[#0F172A] outline-none transition duration-150 focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20"
                >
                  {allowedSenders.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                      {member.linkedUserId === user?.id ? ' (You)' : ' (Guest)'}
                    </option>
                  ))}
                </select>
                {errors.paidById && (
                  <p className="mt-1 text-xs text-[#DC2626]">
                    {errors.paidById.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="paidToId"
                  className="mb-1.5 block text-sm font-medium text-[#0F172A]"
                >
                  Paid To
                </label>
                <select
                  id="paidToId"
                  {...register('paidToId')}
                  disabled={recipientOptions.length === 0}
                  className="w-full rounded-xl border border-[#E0F2FE] bg-[#F0F9FF]/70 px-3.5 py-2.5 text-sm text-[#0F172A] outline-none transition duration-150 focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20"
                >
                  {recipientOptions.length === 0 ? (
                    <option value="">No other members in group</option>
                  ) : (
                    recipientOptions.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name}
                        {member.guest ? ' (Guest)' : ''}
                      </option>
                    ))
                  )}
                </select>
                {errors.paidToId && (
                  <p className="mt-1 text-xs text-[#DC2626]">
                    {errors.paidToId.message}
                  </p>
                )}
              </div>

              <Input
                label="Amount (₹)"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                error={errors.amount?.message}
                {...register('amount')}
              />

              <Button
                type="submit"
                disabled={recipientOptions.length === 0}
                className="w-full"
              >
                Record Repayment
              </Button>
            </div>
          </form>
        </div>
      </div>

      <ConfirmDialog
        open={pendingSettlement !== null}
        title="Confirm Settlement"
        description={
          pendingSettlement
            ? `Record a repayment of ${formatCurrency(
                Number(pendingSettlement.amount)
              )} from ${selectedSender?.name ?? 'selected sender'} to ${
                selectedRecipient?.name ?? 'selected recipient'
              }?`
            : ''
        }
        confirmLabel="Confirm Repayment"
        isLoading={submitting}
        onConfirm={confirmSettlement}
        onCancel={() => setPendingSettlement(null)}
      />
    </section>
  );
}
