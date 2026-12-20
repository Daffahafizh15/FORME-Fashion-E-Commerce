import React, { useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Info, Shield } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { InputField } from '../../components/common/InputField';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';

export const AdminLoginPage: React.FC = () => {
  const { login, logout, isAuthenticated, isAdmin, isLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedRedirect = searchParams.get('redirect');
  const redirectTarget =
    requestedRedirect?.startsWith('/admin/') && requestedRedirect !== '/admin/login'
      ? requestedRedirect
      : '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-950">
        <LoadingSpinner message="Memeriksa sesi admin..." />
      </div>
    );
  }

  if (isAuthenticated && isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const loggedUser = await login(email, password);
      if (loggedUser.role !== 'ADMIN') {
        logout();
        setError('Akun ini tidak memiliki akses Administrator.');
        return;
      }
      navigate(redirectTarget, { replace: true });
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Login Admin gagal. Periksa kembali email dan password Anda.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-neutral-950 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block">
            <span className="font-heading font-black text-3xl tracking-[0.25em] text-white">
              FORME
            </span>
          </Link>
          <p className="mt-2 text-[11px] uppercase tracking-[0.25em] text-neutral-400">
            Administrator Portal
          </p>
        </div>

        <section className="bg-white p-8 sm:p-10 border border-neutral-200 rounded-sm shadow-xl">
          <div className="mb-7">
            <div className="w-10 h-10 mb-4 flex items-center justify-center bg-neutral-100 text-forme-primary rounded-sm">
              <Shield size={20} />
            </div>
            <h1 className="font-heading font-bold text-xl text-forme-text-primary">
              Login Admin
            </h1>
            <p className="mt-1 text-xs text-forme-text-secondary">
              Masuk untuk mengelola dashboard toko FORME.
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3 bg-red-50 border border-red-200 text-forme-status-danger rounded-sm text-xs flex items-center gap-2">
              <Info size={14} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <InputField
              label="Alamat Email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="admin@forme.com"
              autoComplete="username"
              required
            />
            <InputField
              label="Password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Masukkan password"
              autoComplete="current-password"
              required
            />
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              isLoading={submitting}
            >
              Masuk ke Dashboard
            </Button>
          </form>

          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 text-xs text-forme-text-secondary hover:text-forme-primary transition-colors"
          >
            <ArrowLeft size={14} />
            Kembali ke website toko
          </Link>
        </section>
      </div>
    </main>
  );
};
