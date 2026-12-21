import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowRight, Plus, Search, UsersRound } from 'lucide-react';
import { groupService } from '../services/groupService';
import type { GroupResponse } from '../types/group';
import { formatShortDate } from '../utils/formatters';
import { getErrorMessage } from '../utils/getErrorMessage';
import { SkeletonBlock } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';

export default function GroupsPage() {
  const [groups, setGroups] = useState<GroupResponse[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    groupService
      .getMyGroups()
      .then((data) => {
        if (active) setGroups(data);
      })
      .catch((error) => {
        if (active) toast.error(getErrorMessage(error));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const filteredGroups = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return groups;
    return groups.filter(
      (g) =>
        g.name.toLowerCase().includes(query) ||
        (g.description ?? '').toLowerCase().includes(query)
    );
  }, [groups, search]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6 lg:px-8" role="status" aria-label="Loading groups">
        <SkeletonBlock className="h-10 w-56" />
        <SkeletonBlock className="h-10 w-80" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <SkeletonBlock key={i} className="h-48 w-full rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <section className="animate-page-enter px-4 py-7 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#059669]">
              Groups
            </p>
            <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-[#0F172A]">
              Your Expense Groups
            </h1>
            <p className="mt-1 text-sm text-[#475569]">
              Select a group to view expenses, balances, and simplified debts.
            </p>
          </div>
          <Link
            to="/groups/new"
            className="inline-flex items-center gap-2 rounded-full bg-[#059669] px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-[#059669]/20 transition duration-150 hover:bg-[#047857] active:scale-[0.98]"
          >
            <Plus size={16} /> Create Group
          </Link>
        </header>

        <div className="relative mt-6 max-w-md">
          <Search
            size={17}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#475569]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search groups by name or description..."
            aria-label="Search groups"
            className="w-full rounded-xl border border-[#CBD5E1] bg-[#FFFFFF] py-2.5 pl-10 pr-4 text-sm text-[#0F172A] placeholder-[#475569]/70 outline-none transition duration-150 focus:border-[#059669] focus:ring-2 focus:ring-[#059669]/20"
          />
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredGroups.map((group, idx) => (
            <Link
              key={group.id}
              to={`/groups/${group.id}`}
              style={{ animationDelay: `${Math.min(idx * 45, 360)}ms` }}
              className="animate-slide-in-item group flex flex-col rounded-3xl border border-white/85 bg-[#FFFFFF]/95 backdrop-blur-sm p-5 shadow-[0_14px_34px_-14px_rgba(14,116,144,0.16)] transition duration-200 hover:-translate-y-0.5 hover:border-[#059669]/70 hover:shadow-[0_0_24px_rgba(5,150,105,0.08)]"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D1FAE5] text-[#059669] ring-1 ring-[#059669]/20">
                  <UsersRound size={20} aria-hidden="true" />
                </span>
                <span className="rounded-full bg-[#F8FAFC] px-2.5 py-1 text-xs font-semibold text-[#475569] ring-1 ring-[#E2E8F0]">
                  {group.members.length} member
                  {group.members.length === 1 ? '' : 's'}
                </span>
              </div>

              <h2 className="font-display mt-4 text-lg font-bold text-[#0F172A] transition-colors group-hover:text-[#059669]">
                {group.name}
              </h2>

              <p className="mt-1.5 line-clamp-2 min-h-10 text-sm text-[#475569]">
                {group.description || 'No description provided.'}
              </p>

              <div className="mt-5 flex items-center justify-between border-t border-[#CBD5E1] pt-4 text-xs text-[#475569]">
                <span>
                  By <strong className="text-[#0F172A]">{group.createdByName}</strong> ·{' '}
                  {formatShortDate(group.createdAt)}
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-[#059669]">
                  Open <ArrowRight size={14} />
                </span>
              </div>
            </Link>
          ))}

          {filteredGroups.length === 0 && (
            <div className="col-span-full">
              <EmptyState
                icon={UsersRound}
                title={search ? 'No matching groups' : 'No groups yet'}
                description={
                  search
                    ? 'Try a different search term.'
                    : 'Create your first group to start splitting expenses.'
                }
                action={
                  !search && (
                    <Link
                      to="/groups/new"
                      className="inline-flex items-center gap-2 rounded-full bg-[#059669] px-4 py-2 text-sm font-semibold text-white hover:bg-[#047857]"
                    >
                      <Plus size={16} /> Create Group
                    </Link>
                  )
                }
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
