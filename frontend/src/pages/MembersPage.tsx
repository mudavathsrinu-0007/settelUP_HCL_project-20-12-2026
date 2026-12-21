import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import toast from 'react-hot-toast';
import { Search, Trash2, UserCheck, UserPlus, UsersRound } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import {
  memberSchema,
  memberSearchSchema,
  type MemberFormData,
  type MemberSearchFormData,
} from '../schemas/memberSchema';
import { memberService } from '../services/memberService';
import type { MemberResponse } from '../types/member';
import { formatShortDate } from '../utils/formatters';
import { getErrorMessage } from '../utils/getErrorMessage';
import { SkeletonBlock } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import ConfirmDialog from '../components/common/ConfirmDialog';

const darkCard =
  'rounded-3xl border border-white/85 bg-[#FFFFFF]/95 backdrop-blur-sm shadow-[0_14px_34px_-14px_rgba(14,116,144,0.16)]';

export default function MembersPage() {
  const { user } = useAuth();
  const [members, setMembers] = useState<MemberResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [registering, setRegistering] = useState(false);
  const [searching, setSearching] = useState(false);
  const [searchResult, setSearchResult] = useState<MemberResponse | null>(null);
  const [searchNotFound, setSearchNotFound] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState<MemberResponse | null>(
    null
  );
  const [deleting, setDeleting] = useState(false);

  const {
    register: registerField,
    handleSubmit: handleRegisterSubmit,
    reset: resetRegisterForm,
    formState: { errors: registerErrors },
  } = useForm<MemberFormData>({
    resolver: zodResolver(memberSchema),
  });

  const {
    register: registerSearchField,
    handleSubmit: handleSearchSubmit,
    formState: { errors: searchErrors },
  } = useForm<MemberSearchFormData>({
    resolver: zodResolver(memberSearchSchema),
  });

  const refreshMembers = useCallback(async () => {
    const data = await memberService.getMyMembers();
    setMembers(data);
  }, []);

  useEffect(() => {
    let active = true;

    async function initMembers() {
      try {
        const data = await memberService.getMyMembers();
        if (active) {
          setMembers(data);
          setError('');
        }
      } catch (err) {
        if (active) {
          const message = getErrorMessage(err);
          setError(message);
          toast.error(message);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void initMembers();
    return () => {
      active = false;
    };
  }, []);

  const onRegisterMember = async (data: MemberFormData) => {
    setRegistering(true);
    try {
      await memberService.registerMember({
        name: data.name.trim(),
        email: data.email.trim(),
      });
      toast.success('Participant registered successfully');
      resetRegisterForm();
      await refreshMembers();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setRegistering(false);
    }
  };

  const onSearchByEmail = async (data: MemberSearchFormData) => {
    setSearching(true);
    setSearchNotFound(false);
    setSearchResult(null);
    try {
      const found = await memberService.findByEmail(data.email.trim());
      setSearchResult(found);
    } catch (err) {
      setSearchNotFound(true);
      toast.error(getErrorMessage(err));
    } finally {
      setSearching(false);
    }
  };

  const handleDeleteMember = async () => {
    if (!memberToDelete) return;
    setDeleting(true);
    try {
      await memberService.deleteMember(memberToDelete.id);
      toast.success(`${memberToDelete.name} deleted`);
      setMemberToDelete(null);
      await refreshMembers();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <section className="animate-page-enter px-4 py-7 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">
        <header>
          <p className="text-xs font-bold uppercase tracking-widest text-[#059669]">
            Participants
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-[#0F172A]">
            Member Management
          </h1>
          <p className="mt-1 text-sm text-[#475569]">
            Register expense participants with just a name and email — no
            password or login account required.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          {/* Left: Register New Member + Exact Email Search */}
          <div className="space-y-6">
            <form
              onSubmit={handleRegisterSubmit(onRegisterMember)}
              className={`${darkCard} p-6`}
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D1FAE5] text-[#059669] ring-1 ring-[#059669]/20">
                  <UserPlus size={19} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0F172A]">
                    Register New Member
                  </h2>
                  <p className="text-xs text-[#475569]">
                    Create a participant profile for group expense splitting
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                <Input
                  label="Member Name"
                  placeholder="e.g., Rahul Sharma"
                  error={registerErrors.name?.message}
                  {...registerField('name')}
                />

                <Input
                  label="Email Address"
                  type="email"
                  placeholder="rahul@example.com"
                  error={registerErrors.email?.message}
                  {...registerField('email')}
                />

                <Button
                  type="submit"
                  isLoading={registering}
                  className="w-full"
                >
                  Register Member
                </Button>
              </div>
            </form>

            {/* Exact-email lookup for other registered participants */}
            <form
              onSubmit={handleSearchSubmit(onSearchByEmail)}
              className={`${darkCard} p-6`}
            >
              <div className="flex items-center gap-2">
                <Search size={18} className="text-[#059669]" />
                <h2 className="font-display text-lg font-bold text-[#0F172A]">
                  Find Participant by Exact Email
                </h2>
              </div>
              <p className="mt-1 text-xs text-[#475569]">
                Look up another registered participant by their exact email
                address.
              </p>

              <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <Input
                    label="Participant Email"
                    type="email"
                    placeholder="participant@example.com"
                    error={searchErrors.email?.message}
                    {...registerSearchField('email')}
                  />
                </div>
                <Button
                  type="submit"
                  variant="outline"
                  isLoading={searching}
                  className="sm:mb-0.5"
                >
                  Search
                </Button>
              </div>

              {searchResult && (
                <div className="animate-success-pop mt-4 flex items-center justify-between gap-3 rounded-xl border border-[#059669]/40 bg-[#F8FAFC] p-4">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 font-semibold text-[#0F172A]">
                      <UserCheck
                        size={16}
                        className="text-[#059669]"
                        aria-hidden="true"
                      />
                      {searchResult.name}
                    </p>
                    <p className="truncate text-xs text-[#475569]">
                      {searchResult.email}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-[#D1FAE5] px-2.5 py-0.5 text-[11px] font-semibold text-[#059669] ring-1 ring-[#059669]/20">
                    {searchResult.guest ? 'Guest' : 'Linked Account'}
                  </span>
                </div>
              )}

              {searchNotFound && (
                <p className="mt-4 text-xs text-[#DC2626]">
                  No participant found with that exact email.
                </p>
              )}
            </form>
          </div>

          {/* Right: Accessible Member List */}
          <section className={`${darkCard} p-6`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0F172A]">
                  Registered Participants
                </h2>
                <p className="text-xs text-[#475569]">
                  Participants you registered and your own linked profile
                </p>
              </div>
              <span className="rounded-full bg-[#F8FAFC] px-3 py-1 text-xs font-semibold text-[#475569] ring-1 ring-[#E2E8F0]">
                {members.length} total
              </span>
            </div>

            {loading ? (
              <div className="mt-5 space-y-3" role="status" aria-label="Loading members">
                {[0, 1, 2].map((i) => (
                  <SkeletonBlock key={i} className="h-16 w-full rounded-xl" />
                ))}
              </div>
            ) : error ? (
              <p
                role="alert"
                className="mt-5 rounded-xl border border-[#DC2626]/40 bg-[#DC2626]/10 p-4 text-sm text-[#DC2626]"
              >
                {error}
              </p>
            ) : members.length > 0 ? (
              <div className="mt-5 space-y-3">
                {members.map((member, idx) => (
                  <div
                    key={member.id}
                    style={{ animationDelay: `${Math.min(idx * 45, 360)}ms` }}
                    className="animate-slide-in-item flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E0F2FE] bg-[#F0F9FF]/70 p-4 transition duration-200 hover:-translate-y-0.5 hover:border-[#059669]/50 hover:shadow-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#0F172A]">
                        {member.name}
                      </p>
                      <p className="truncate text-xs text-[#475569]">
                        {member.email} · Added{' '}
                        {formatShortDate(member.createdAt)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          member.guest
                            ? 'bg-[#FFFFFF] text-[#475569] ring-1 ring-[#E2E8F0]'
                            : 'bg-[#D1FAE5] text-[#059669] ring-1 ring-[#059669]/20'
                        }`}
                      >
                        {member.guest ? 'Guest Participant' : 'Linked Account'}
                      </span>
                      {member.guest && member.registeredById === user?.id && (
                        <button
                          type="button"
                          onClick={() => setMemberToDelete(member)}
                          aria-label={`Delete ${member.name}`}
                          title={`Delete ${member.name}`}
                          className="rounded-lg border border-[#DC2626]/35 bg-[#DC2626]/10 p-1.5 text-[#DC2626] transition hover:bg-[#DC2626]/15"
                        >
                          <Trash2 size={14} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-5">
                <EmptyState
                  icon={UsersRound}
                  title="No participants yet"
                  description="Register your first expense participant using the form."
                />
              </div>
            )}
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={memberToDelete !== null}
        title="Delete Participant"
        description={
          memberToDelete
            ? `Permanently delete ${memberToDelete.name}? Deletion is only allowed if they have no group memberships, account links, or financial history.`
            : ''
        }
        confirmLabel="Delete Participant"
        isLoading={deleting}
        onConfirm={handleDeleteMember}
        onCancel={() => setMemberToDelete(null)}
      />
    </section>
  );
}
