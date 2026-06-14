import { useState, useEffect, useCallback } from 'react';
import { Amplify } from 'aws-amplify';
import {
  signIn,
  signOut,
  signUp,
  confirmSignUp,
  resetPassword,
  confirmResetPassword,
  fetchAuthSession,
  getCurrentUser,
} from 'aws-amplify/auth';
import Config from 'react-native-config';

Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId:       Config.COGNITO_USER_POOL_ID,
      userPoolClientId: Config.COGNITO_CLIENT_ID,
    },
  },
});

// Module-level token cache so api.js interceptor can call it without hooks
let _cachedToken = null;
export const getTokenSilently = {
  getIdToken: async () => {
    try {
      const session = await fetchAuthSession();
      _cachedToken = session.tokens?.idToken?.toString() ?? null;
      return _cachedToken;
    } catch {
      return null;
    }
  },
};

export function useAuth() {
  const [user, setUser]                = useState(null);
  const [isAuthenticated, setIsAuth]   = useState(false);
  const [loading, setLoading]          = useState(true);

  useEffect(() => {
    getCurrentUser()
      .then(u => { setUser(u); setIsAuth(true); })
      .catch(() => { setUser(null); setIsAuth(false); })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email, password) => {
    const result = await signIn({ username: email, password });
    const u = await getCurrentUser();
    setUser(u);
    setIsAuth(true);
    return result;
  }, []);

  const register = useCallback(async (email, password) => {
    return signUp({ username: email, password, options: { userAttributes: { email } } });
  }, []);

  const confirmRegistration = useCallback(async (email, code) => {
    return confirmSignUp({ username: email, confirmationCode: code });
  }, []);

  const logout = useCallback(async () => {
    await signOut();
    _cachedToken = null;
    setUser(null);
    setIsAuth(false);
  }, []);

  const forgotPassword = useCallback(async email => {
    return resetPassword({ username: email });
  }, []);

  const confirmForgotPassword = useCallback(async (email, code, newPassword) => {
    return confirmResetPassword({ username: email, confirmationCode: code, newPassword });
  }, []);

  const getIdToken = useCallback(async () => {
    return getTokenSilently.getIdToken();
  }, []);

  return {
    user,
    isAuthenticated,
    loading,
    login,
    register,
    confirmRegistration,
    logout,
    forgotPassword,
    confirmForgotPassword,
    getIdToken,
  };
}
