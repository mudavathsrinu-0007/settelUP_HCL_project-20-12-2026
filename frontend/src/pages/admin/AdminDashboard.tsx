import { useEffect, useState } from 'react';
import { Users, ShieldCheck, UserRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { userService } from '../../services/userService';
import { getErrorMessage } from '../../utils/getErrorMessage';
import Button from '../../components/common/Button';
import { SkeletonBlock } from '../../components/common/Skeleton';
import type { User } from '../../types/auth';

const darkCard =
  'rounded-3xl border border-white/85 bg-[#FFFFFF]/95 backdrop-blur-sm shadow-[0_14px_34px_-14px_rgba(14,116,144,0.16)]';

export default function AdminDashboard() {
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    async function loadUsers() {
      try {
        const data = await userService.getAllUsers();
        if (active) {
          setUsers(data);
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadUsers();

    return () => {
      active = false;
    };
  }, []);

  async function handleDelete(target: User) {
    if (
      target.role === 'ADMIN' ||
      target.id === currentUser?.id
    ) {
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${target.name}?`
    );

    if (!confirmed) return;

    setDeletingId(target.id);

    try {
      await userService.deleteUser(target.id);
      setUsers((previous) =>
        previous.filter((user) => user.id !== target.id)
      );
      toast.success('User deleted successfully');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-7 sm:px-6 lg:px-8" role="status" aria-label="Loading admin dashboard">
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <SkeletonBlock key={i} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
        <SkeletonBlock className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <p
          role="alert"
          className="rounded-xl border border-[#DC2626]/40 bg-[#DC2626]/10 p-4 text-sm text-[#DC2626]"
        >
          {error}
        </p>
      </div>
    );
  }

  const adminCount = users.filter(
    (user) => user.role === 'ADMIN'
  ).length;

  const customerCount = users.filter(
    (user) => user.role === 'CUSTOMER'
  ).length;

  const statistics = [
    {
      label: 'Total users',
      value: users.length,
      icon: Users,
    },
    {
      label: 'Admins',
      value: adminCount,
      icon: ShieldCheck,
    },
    {
      label: 'Customers',
      value: customerCount,
      icon: UserRound,
    },
  ];

  return (
    <section className="animate-page-enter px-4 py-7 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-bold uppercase tracking-widest text-[#059669]">
          Administration
        </p>
        <h1 className="font-display mt-1 text-3xl font-bold text-[#0F172A]">
          Admin Dashboard
        </h1>
        <p className="mt-1 text-sm text-[#475569]">
          Manage registered SettleUp users.
        </p>

        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          {statistics.map(({ label, value, icon: Icon }, idx) => (
            <div
              key={label}
              style={{ animationDelay: `${idx * 60}ms` }}
              className={`${darkCard} animate-card-enter p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#059669]/60`}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D1FAE5] text-[#059669] ring-1 ring-[#059669]/20">
                <Icon size={20} aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm text-[#475569]">{label}</p>
              <p className="mt-1 text-3xl font-extrabold text-[#0F172A]">
                {value}
              </p>
            </div>
          ))}
        </div>

        <div className={`${darkCard} mt-7 overflow-x-auto`}>
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E0F2FE] bg-[#F0F9FF]/70 text-xs uppercase tracking-wider text-[#475569]">
              <tr>
                <th scope="col" className="p-4">ID</th>
                <th scope="col" className="p-4">Name</th>
                <th scope="col" className="p-4">Email</th>
                <th scope="col" className="p-4">Role</th>
                <th scope="col" className="p-4">Action</th>
              </tr>
            </thead>

            <tbody>
              {users.map((user) => (
                <tr
                  key={user.id}
                  className="border-t border-[#CBD5E1] transition hover:bg-[#F8FAFC]/60"
                >
                  <td className="p-4 text-[#475569]">{user.id}</td>
                  <td className="p-4 font-semibold text-[#0F172A]">
                    {user.name}
                  </td>
                  <td className="p-4 text-[#475569]">{user.email}</td>

                  <td className="p-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        user.role === 'ADMIN'
                          ? 'bg-[#D1FAE5] text-[#059669] ring-1 ring-[#059669]/20'
                          : 'bg-[#F8FAFC] text-[#475569] ring-1 ring-[#E2E8F0]'
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>

                  <td className="p-4">
                    <Button
                      variant="danger"
                      disabled={
                        user.role === 'ADMIN' ||
                        user.id === currentUser?.id ||
                        deletingId !== null
                      }
                      isLoading={deletingId === user.id}
                      onClick={() => void handleDelete(user)}
                      className="px-3 py-1.5 text-xs"
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}

              {users.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="p-8 text-center text-[#475569]"
                  >
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
