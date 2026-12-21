import { Toaster } from 'react-hot-toast';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import AppRoutes from './routes/AppRoutes';
import { useAuth } from './hooks/useAuth';

export default function App() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="flex min-h-screen flex-col text-[#0F172A]">
      {!isAuthenticated && <Navbar />}

      <main className="flex-1">
        <AppRoutes />
      </main>

      {!isAuthenticated && <Footer />}

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#FFFFFF',
            color: '#0F172A',
            border: '1px solid #BAE6FD',
            borderRadius: '16px',
            boxShadow: '0 12px 30px -10px rgba(14, 116, 144, 0.2)',
          },
        }}
      />
    </div>
  );
}
