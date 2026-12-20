import { Link } from 'react-router-dom';
import { ShieldCheck, LockKeyhole, Users } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const features = [
  {
    icon: LockKeyhole,
    title: 'Secure Authentication',
    description: 'JWT authentication and BCrypt password hashing.',
  },
  {
    icon: ShieldCheck,
    title: 'Protected Routes',
    description: 'Authenticated access to protected resources.',
  },
  {
    icon: Users,
    title: 'Role-Based Access',
    description: 'Separate permissions for customers and admins.',
  },
];

export default function HomePage() {
  const { user, isAuthenticated, isLoading } = useAuth();

  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <div className="mx-auto max-w-2xl text-center">
        <ShieldCheck
          size={64}
          className="mx-auto mb-6 text-blue-600"
        />

        <h1 className="text-4xl font-bold sm:text-5xl">
          SettleUp
        </h1>

        <p className="mt-5 text-lg text-slate-600">
          Split expenses, track group balances, and settle up
          effortlessly with friends.
        </p>

        {!isLoading && (
          <div className="mt-8">
            {isAuthenticated ? (
              <div className="rounded-xl border bg-white p-6">
                <h2 className="text-xl font-semibold">
                  Welcome, {user?.name}
                </h2>
                <p className="mt-2 text-slate-600">{user?.email}</p>
                <p className="mt-2 text-sm font-medium text-blue-600">
                  Role: {user?.role}
                </p>

                {user?.role === 'ADMIN' && (
                  <Link
                    to="/admin"
                    className="mt-4 inline-block text-blue-600 hover:underline"
                  >
                    Open Admin Dashboard
                  </Link>
                )}
              </div>
            ) : (
              <div className="flex justify-center gap-3">
                <Link
                  to="/register"
                  className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
                >
                  Get Started
                </Link>

                <Link
                  to="/login"
                  className="rounded-lg border border-slate-300 bg-white px-6 py-3 font-medium"
                >
                  Login
                </Link>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-16 grid gap-6 md:grid-cols-3">
        {features.map(({ icon: Icon, title, description }) => (
          <article key={title} className="rounded-xl border bg-white p-6">
            <Icon size={28} className="mb-4 text-blue-600" />
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="mt-2 text-sm text-slate-600">
              {description}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
