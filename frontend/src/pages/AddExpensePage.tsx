import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { ArrowLeft, ReceiptText } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { expenseSchema, type ExpenseFormData } from '../schemas/expenseSchema';
import { expenseService } from '../services/expenseService';
import { groupService } from '../services/groupService';
import type { GroupResponse } from '../types/group';
import type { SplitType } from '../types/expense';
import { formatCurrency } from '../utils/formatters';
import { getErrorMessage } from '../utils/getErrorMessage';
import { SkeletonBlock } from '../components/common/Skeleton';
import Button from '../components/common/Button';
import Input from '../components/common/Input';

export default function AddExpensePage() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const numericGroupId = Number(groupId);

  const [group, setGroup] = useState<GroupResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [splitType, setSplitType] = useState<SplitType>('EQUAL');
  const [participantIds, setParticipantIds] = useState<number[]>([]);
  const [splitValues, setSplitValues] = useState<Record<number, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseSchema),
  });

  const watchedAmount = Number(watch('amount') || 0);

  useEffect(() => {
    let active = true;

    async function loadGroup() {
      if (!Number.isFinite(numericGroupId)) return;
      try {
        const loaded = await groupService.getGroup(numericGroupId);
        if (!active) return;
        setGroup(loaded);
        setParticipantIds(loaded.members.map((m) => m.id));
        const defaultPayer =
          loaded.members.find((m) => m.linkedUserId === user?.id) ??
          loaded.members[0];
        if (defaultPayer) {
          setValue('paidById', String(defaultPayer.id));
        }
      } catch (error) {
        if (active) toast.error(getErrorMessage(error));
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadGroup();
    return () => {
      active = false;
    };
  }, [numericGroupId, setValue, user?.id]);

  const toggleParticipant = (memberId: number) => {
    setParticipantIds((current) =>
      current.includes(memberId)
        ? current.filter((id) => id !== memberId)
        : [...current, memberId]
    );
  };

  const splitSummary = useMemo(() => {
    if (splitType === 'EQUAL') {
      const share =
        participantIds.length > 0 && watchedAmount > 0
          ? watchedAmount / participantIds.length
          : 0;
      return `Equal share: ${formatCurrency(share)} per person (${participantIds.length} selected)`;
    }
    const total = participantIds.reduce(
      (sum, id) => sum + Number(splitValues[id] || 0),
      0
    );
    if (splitType === 'EXACT') {
      const diff = watchedAmount - total;
      return `Allocated: ${formatCurrency(total)} of ${formatCurrency(
        watchedAmount
      )} (${diff >= 0 ? `${formatCurrency(diff)} remaining` : `${formatCurrency(Math.abs(diff))} over`})`;
    }
    const pctDiff = 100 - total;
    return `Total percentage: ${total.toFixed(2)}% (${pctDiff.toFixed(2)}% remaining)`;
  }, [participantIds, splitType, splitValues, watchedAmount]);

  const onSubmit = async (data: ExpenseFormData) => {
    if (!group) return;
    if (participantIds.length === 0) {
      toast.error('Select at least one participant');
      return;
    }

    const amount = Number(data.amount);
    const paidById = Number(data.paidById);

    if (splitType === 'EXACT') {
      const total = participantIds.reduce(
        (sum, id) => sum + Number(splitValues[id] || 0),
        0
      );
      if (Math.abs(total - amount) > 0.01) {
        toast.error('Exact split amounts must equal the total expense amount');
        return;
      }
    }

    if (splitType === 'PERCENTAGE') {
      const total = participantIds.reduce(
        (sum, id) => sum + Number(splitValues[id] || 0),
        0
      );
      if (Math.abs(total - 100) > 0.01) {
        toast.error('Percentages must add up to 100%');
        return;
      }
    }

    setSubmitting(true);
    try {
      await expenseService.createExpense(group.id, {
        description: data.description.trim(),
        amount,
        paidById,
        splitType,
        splits: participantIds.map((memberId) => ({
          memberId,
          value:
            splitType === 'EQUAL'
              ? undefined
              : Number(splitValues[memberId] || 0),
        })),
      });
      toast.success('Expense added successfully');
      navigate(`/groups/${group.id}`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div
        className="mx-auto max-w-3xl space-y-5 px-4 py-7 sm:px-6 lg:px-8"
        role="status"
        aria-label="Loading expense form"
      >
        <SkeletonBlock className="h-6 w-36" />
        <SkeletonBlock className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  if (!group) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-12 text-center">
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

  return (
    <section className="animate-page-enter px-4 py-7 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <Link
          to={`/groups/${group.id}`}
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#475569] transition hover:text-[#059669]"
        >
          <ArrowLeft size={16} /> Back to {group.name}
        </Link>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="rounded-3xl border border-white/85 bg-[#FFFFFF]/95 backdrop-blur-sm p-6 shadow-[0_14px_34px_-14px_rgba(14,116,144,0.16)] sm:p-8"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D1FAE5] text-[#059669] ring-1 ring-[#059669]/20">
              <ReceiptText size={21} aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#0F172A]">Add Expense</h1>
              <p className="text-sm text-[#475569]">{group.name}</p>
            </div>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <Input
                label="Description"
                placeholder="e.g., Dinner at Beach Shack"
                error={errors.description?.message}
                {...register('description')}
              />
            </div>

            <Input
              label="Total Amount (₹)"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              error={errors.amount?.message}
              {...register('amount')}
            />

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
                {group.members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                    {member.linkedUserId === user?.id
                      ? ' (You)'
                      : member.guest
                        ? ' (Guest)'
                        : ''}
                  </option>
                ))}
              </select>
              {errors.paidById && (
                <p className="mt-1 text-xs text-[#DC2626]">
                  {errors.paidById.message}
                </p>
              )}
            </div>
          </div>

          {/* Split type selector */}
          <fieldset className="mt-6">
            <legend className="text-sm font-semibold text-[#0F172A]">
              Split Method
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {(['EQUAL', 'EXACT', 'PERCENTAGE'] as SplitType[]).map(
                (method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setSplitType(method)}
                    className={`rounded-xl px-4 py-2 text-sm font-semibold transition duration-150 active:scale-[0.98] ${
                      splitType === method
                        ? 'bg-[#059669] text-white shadow-sm shadow-[#059669]/20'
                        : 'border border-[#E0F2FE] bg-[#F0F9FF]/70 text-[#475569] hover:border-[#059669] hover:text-[#0F172A]'
                    }`}
                  >
                    {method === 'EQUAL'
                      ? 'Equal'
                      : method === 'EXACT'
                        ? 'Exact (₹)'
                        : 'Percentage (%)'}
                  </button>
                )
              )}
            </div>
          </fieldset>

          {/* Participants */}
          <fieldset className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <legend className="text-sm font-semibold text-[#0F172A]">
                Split Between
              </legend>
              <span className="text-xs font-medium text-[#059669]">
                {splitSummary}
              </span>
            </div>

            <div className="mt-3 space-y-2.5">
              {group.members.map((member) => {
                const checked = participantIds.includes(member.id);
                return (
                  <div
                    key={member.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E0F2FE] bg-[#F0F9FF]/70 p-3.5"
                  >
                    <label className="flex flex-1 cursor-pointer items-center gap-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleParticipant(member.id)}
                        className="h-4 w-4 rounded accent-[#059669]"
                      />
                      <span className="text-sm font-semibold text-[#0F172A]">
                        {member.name}
                        {member.linkedUserId === user?.id
                          ? ' (You)'
                          : member.guest
                            ? ' (Guest)'
                            : ''}
                      </span>
                    </label>

                    {checked && splitType !== 'EQUAL' && (
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          aria-label={`${member.name} split value`}
                          placeholder={splitType === 'EXACT' ? '0.00' : '0'}
                          value={splitValues[member.id] ?? ''}
                          onChange={(e) =>
                            setSplitValues((prev) => ({
                              ...prev,
                              [member.id]: e.target.value,
                            }))
                          }
                          className="w-28 rounded-lg border border-[#CBD5E1] bg-[#FFFFFF] px-3 py-1.5 text-right text-sm text-[#0F172A] outline-none transition focus:border-[#059669]"
                        />
                        <span className="text-xs font-bold text-[#475569]">
                          {splitType === 'EXACT' ? '₹' : '%'}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-7 flex flex-wrap justify-end gap-3">
            <Link
              to={`/groups/${group.id}`}
              className="rounded-xl border border-[#E0F2FE] bg-[#F0F9FF]/70 px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition hover:border-[#059669]"
            >
              Cancel
            </Link>
            <Button type="submit" isLoading={submitting}>
              Save Expense
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
