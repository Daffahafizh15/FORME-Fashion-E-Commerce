import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { GoogleSignInButton } from '../../components/common/GoogleSignInButton';
import { Info } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect') || '/';

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGoogleRegister = async (credential: string) => {
    setError(null);
    setLoading(true);
    try {
      await loginWithGoogle(credential);
      navigate(redirectTarget);
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Pendaftaran Google gagal. Silakan coba kembali.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 border border-forme-border rounded-sm shadow-sm">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-block">
            <span className="font-heading font-black text-3xl tracking-[0.25em] text-forme-primary">
              FORME
            </span>
          </Link>
          <h2 className="font-heading font-bold text-xl text-forme-text-primary tracking-wide">
            Buat Akun Customer
          </h2>
          <p className="text-xs text-forme-text-secondary">
            Daftar atau masuk dengan akun Google untuk memesan koleksi FORME.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-forme-status-danger rounded-sm text-xs flex items-center gap-2">
            <Info size={14} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <GoogleSignInButton
          onCredential={handleGoogleRegister}
          onError={() => setError('Pendaftaran Google gagal. Silakan coba kembali.')}
        />
        {loading && <p className="text-center text-xs text-forme-text-secondary">Memproses...</p>}

        <div className="text-center pt-2">
          <p className="text-xs text-forme-text-secondary">
            Sudah punya akun? Masuk dengan Google.{' '}
            <Link
              to={`/login?redirect=${encodeURIComponent(redirectTarget)}`}
              className="font-bold text-forme-primary hover:underline"
            >
              Kembali
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
