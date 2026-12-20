import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { AppRoutes } from './routes/AppRoutes';
import { GoogleOAuthProvider } from '@react-oauth/google';

export const App: React.FC = () => {
  const appContent = (
    <AuthProvider>
      <CartProvider>
        <AppRoutes />
      </CartProvider>
    </AuthProvider>
  );
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  return (
    <BrowserRouter>
      {googleClientId ? (
        <GoogleOAuthProvider clientId={googleClientId}>{appContent}</GoogleOAuthProvider>
      ) : (
        appContent
      )}
    </BrowserRouter>
  );
};

export default App;
