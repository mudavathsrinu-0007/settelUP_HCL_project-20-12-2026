import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { ArrowLeft, UsersRound } from 'lucide-react';
import { groupSchema, type GroupFormData } from '../schemas/groupSchema';
import { groupService } from '../services/groupService';
import { getErrorMessage } from '../utils/getErrorMessage';
import Button from '../components/common/Button';
import Input from '../components/common/Input';

export default function CreateGroupPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<GroupFormData>({
    resolver: zodResolver(groupSchema),
  });

  const onSubmit = async (data: GroupFormData) => {
    setSubmitting(true);
    try {
      const created = await groupService.createGroup({
        name: data.name.trim(),
        description: data.description?.trim() || undefined,
      });
      toast.success('Group created successfully');
      navigate(`/groups/${created.id}`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="animate-page-enter px-4 py-7 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl">
        <Link
          to="/groups"
          className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-[#475569] transition hover:text-[#059669]"
        >
          <ArrowLeft size={16} /> Back to Groups
        </Link>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="rounded-3xl border border-white/85 bg-[#FFFFFF]/95 backdrop-blur-sm p-6 shadow-[0_14px_34px_-14px_rgba(14,116,144,0.16)] sm:p-8"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#D1FAE5] text-[#059669] ring-1 ring-[#059669]/20">
            <UsersRound size={22} aria-hidden="true" />
          </span>

          <h1 className="font-display mt-4 text-2xl font-bold text-[#0F172A]">
            Create Expense Group
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            You will be added as the group creator. After creating the group,
            you can invite registered SettleUp members by email.
          </p>

          <div className="mt-6 space-y-5">
            <Input
              label="Group Name"
              placeholder="e.g., Goa Weekend Trip"
              error={errors.name?.message}
              {...register('name')}
            />

            <div>
              <label
                htmlFor="description"
                className="mb-1.5 block text-sm font-medium text-[#0F172A]"
              >
                Description (Optional)
              </label>
              <textarea
                id="description"
                rows={3}
                placeholder="Shared travel, hotel, and dining expenses"
                {...register('description')}
                className="w-full rounded-xl border border-[#E0F2FE] bg-[#F0F9FF]/70 px-3.5 py-2.5 text-sm text-[#0F172A] placeholder-[#475569]/60 outline-none transition duration-150 focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-[#DC2626]">
                  {errors.description.message}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <Link
              to="/groups"
              className="rounded-xl border border-[#E0F2FE] bg-[#F0F9FF]/70 px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition hover:border-[#059669]"
            >
              Cancel
            </Link>
            <Button type="submit" isLoading={submitting}>
              Create Group
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
