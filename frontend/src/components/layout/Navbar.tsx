import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../hooks/useAuth';
import { appConfig } from '../../config/appConfig';
import { getErrorMessage } from '../../utils/getErrorMessage';
import Button from '../common/Button';

export default function Navbar() {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      toast.success('Logged out successfully');
      navigate('/login', { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <header className="border-b bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <Link
          to="/"
          className="flex items-center gap-2 text-xl font-bold text-blue-600"
        >
          <ShieldCheck size={26} />
          {appConfig.appName}
        </Link>

        <div className="flex flex-wrap items-center gap-4">
          <Link
            to="/"
            className="text-sm font-medium hover:text-blue-600"
          >
            Home
          </Link>

          {!isLoading &&
            (isAuthenticated ? (
              <>
                {user?.role === 'ADMIN' && (
                  <Link
                    to="/admin"
                    className="text-sm font-medium hover:text-blue-600"
                  >
                    Dashboard
                  </Link>
                )}

                <span className="text-sm text-slate-600">
                  Hi, {user?.name}
                </span>

                <Button variant="secondary" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-medium hover:text-blue-600"
                >
                  Login
                </Link>

                <Link
                  to="/register"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
                >
                  Sign up
                </Link>
              </>
            ))}
        </div>
      </nav>
    </header>
  );
}
