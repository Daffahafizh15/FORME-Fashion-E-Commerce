import React from 'react';
import { GoogleLogin } from '@react-oauth/google';

interface GoogleSignInButtonProps {
  onCredential: (credential: string) => void;
  onError: () => void;
}

export const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  onCredential,
  onError,
}) => {
  if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) {
    return (
      <p role="alert" className="text-center text-xs text-amber-700">
        Login Google belum dikonfigurasi. Isi VITE_GOOGLE_CLIENT_ID pada frontend/.env.
      </p>
    );
  }

  return (
    <div className="flex justify-center">
      <GoogleLogin
        onSuccess={(response) => {
          if (response.credential) {
            onCredential(response.credential);
          } else {
            onError();
          }
        }}
        onError={onError}
        theme="outline"
        size="large"
        text="continue_with"
        shape="rectangular"
        width={280}
      />
    </div>
  );
};
