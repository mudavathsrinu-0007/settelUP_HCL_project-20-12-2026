import { useEffect, useState } from 'react';
import { Users, ShieldCheck, UserRound } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { userService } from '../../services/userService';
import { getErrorMessage } from '../../utils/getErrorMessage';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import type { User } from '../../types/auth';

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
    return <Loader message="Loading users..." />;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <p role="alert" className="text-red-600">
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
    <section className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Admin Dashboard</h1>
      <p className="mt-2 text-slate-600">Manage registered users.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {statistics.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-xl border bg-white p-5">
            <Icon size={24} className="text-blue-600" />
            <p className="mt-3 text-sm text-slate-500">{label}</p>
            <p className="mt-1 text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 overflow-x-auto rounded-xl border bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 text-slate-700">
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
              <tr key={user.id} className="border-t">
                <td className="p-4">{user.id}</td>
                <td className="p-4">{user.name}</td>
                <td className="p-4">{user.email}</td>

                <td className="p-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      user.role === 'ADMIN'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-slate-100 text-slate-700'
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
                    className="text-xs"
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
                  className="p-8 text-center text-slate-500"
                >
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
