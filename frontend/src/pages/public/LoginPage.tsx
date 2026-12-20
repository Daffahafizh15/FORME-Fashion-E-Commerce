import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { GoogleSignInButton } from '../../components/common/GoogleSignInButton';
import { Lock, Info } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { loginWithGoogle, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const requestedRedirect = searchParams.get('redirect');
  const redirectTarget =
    requestedRedirect?.startsWith('/') &&
    !requestedRedirect.startsWith('//') &&
    !requestedRedirect.startsWith('/admin')
      ? requestedRedirect
      : '/';

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const isFromProductDetail = redirectTarget.startsWith('/products/');

  const handleGoogleLogin = async (credential: string) => {
    setError(null);
    setLoading(true);
    try {
      const loggedUser = await loginWithGoogle(credential);
      if (loggedUser.role !== 'CUSTOMER') {
        logout();
        setError('Halaman ini khusus untuk login Customer.');
        return;
      }
      navigate(redirectTarget);
    } catch {
      setError('Login Google gagal. Pastikan Anda menggunakan akun Google Customer dan coba kembali.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 border border-forme-border rounded-sm shadow-sm">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-block">
            <span className="font-heading font-black text-3xl tracking-[0.25em] text-forme-primary">
              FORME
            </span>
          </Link>
          <h2 className="font-heading font-bold text-xl text-forme-text-primary tracking-wide">
            Masuk ke Akun Anda
          </h2>
          <p className="text-xs text-forme-text-secondary">
            Masuk dengan akun Google untuk melanjutkan belanja di FORME.
          </p>
        </div>

        {/* Notice if redirected from Product Detail */}
        {isFromProductDetail && (
          <div className="p-3.5 bg-neutral-900 text-white rounded-sm flex items-start gap-3 text-xs leading-relaxed animate-fadeIn">
            <Lock size={16} className="shrink-0 mt-0.5 text-neutral-300" />
            <div>
              <span className="font-bold block uppercase tracking-wider text-[11px]">
                Akses Detail Produk Terproteksi
              </span>
              Silakan login atau daftar akun untuk melihat varian lengkap, ketersediaan stok, dan memesan produk ini.
            </div>
          </div>
        )}

        {/* Error message alert */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-forme-status-danger rounded-sm text-xs flex items-center gap-2">
            <Info size={14} className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <section className="space-y-3">
          <p className="text-[11px] text-forme-text-secondary uppercase tracking-widest font-semibold text-center">
            Masuk sebagai Customer
          </p>
          <GoogleSignInButton
            onCredential={handleGoogleLogin}
            onError={() => setError('Login Google gagal. Silakan coba kembali.')}
          />
        </section>

        {/* Register Link */}
        <div className="text-center pt-2">
          <p className="text-xs text-forme-text-secondary">
            Ingin membuat akun Customer?{' '}
            <Link
              to={`/register?redirect=${encodeURIComponent(redirectTarget)}`}
              className="font-bold text-forme-primary hover:underline"
            >
              Daftar di sini
            </Link>
          </p>
        </div>
        {loading && <p className="text-center text-xs text-forme-text-secondary">Memproses...</p>}
      </div>
    </div>
  );
};
