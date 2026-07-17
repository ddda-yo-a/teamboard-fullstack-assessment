import { ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { getApiErrorMessage, setUnauthorizedHandler } from '../../api/api-client';
import * as authApi from '../../api/auth-api';
import { AuthResponse, User } from '../../types/api';
import { clearAccessToken, getAccessToken, setAccessToken } from '../../utils/token-storage';
import { AuthContext, AuthContextValue } from './auth-context';

function applyAuthResponse(response: AuthResponse): { user: User; accessToken: string } {
  setAccessToken(response.accessToken);
  return {
    user: response.user,
    accessToken: response.accessToken,
  };
}

export function AuthProvider({ children }: { children: ReactNode }): React.JSX.Element {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setTokenState] = useState<string | null>(() => getAccessToken());
  const [isLoading, setIsLoading] = useState(true);

  const logout = useCallback(() => {
    clearAccessToken();
    setUser(null);
    setTokenState(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  useEffect(() => {
    let isMounted = true;

    async function restoreSession(): Promise<void> {
      const storedToken = getAccessToken();
      if (!storedToken) {
        if (isMounted) {
          setIsLoading(false);
        }
        return;
      }

      try {
        const currentUser = await authApi.getCurrentUser();
        if (isMounted) {
          setUser(currentUser);
          setTokenState(storedToken);
        }
      } catch {
        logout();
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void restoreSession();
    return () => {
      isMounted = false;
    };
  }, [logout]);

  const login = useCallback(async (payload: authApi.LoginPayload) => {
    try {
      const response = await authApi.login(payload);
      const nextAuth = applyAuthResponse(response);
      setUser(nextAuth.user);
      setTokenState(nextAuth.accessToken);
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }, []);

  const signup = useCallback(async (payload: authApi.SignupPayload) => {
    try {
      const response = await authApi.signup(payload);
      const nextAuth = applyAuthResponse(response);
      setUser(nextAuth.user);
      setTokenState(nextAuth.accessToken);
    } catch (error) {
      throw new Error(getApiErrorMessage(error), { cause: error });
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      accessToken,
      isAuthenticated: Boolean(user && accessToken),
      isLoading,
      login,
      signup,
      logout,
    }),
    [accessToken, isLoading, login, logout, signup, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
