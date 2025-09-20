import axios from 'axios';
import { useMemo, useEffect, useCallback } from 'react';

import { useSetState } from 'src/hooks/use-set-state';

import { STORAGE_KEY } from './constant';
import { AuthContext } from './auth-context';
import { isAccessTokenValid, startInactivityTimer } from './utils';

export function AuthProvider({ children }) {
  const { state, setState } = useSetState({
    user: null,
    loading: true,
  });

  useEffect(() => {
    startInactivityTimer();
  }, []);

  const checkUserSession = useCallback(() => {
    const accessToken = sessionStorage.getItem(STORAGE_KEY.ACCESS);
    const storedUser = sessionStorage.getItem(STORAGE_KEY.USER);

    if (accessToken && storedUser && isAccessTokenValid(accessToken)) {
      let user = null;
      try {
        user = JSON.parse(storedUser);
      } catch (e) {
        // If storedUser is not JSON, treat as unauthenticated and clean up
        sessionStorage.removeItem(STORAGE_KEY.ACCESS);
        sessionStorage.removeItem(STORAGE_KEY.REFRESH);
        sessionStorage.removeItem(STORAGE_KEY.USER);
        delete axios.defaults.headers.common.Authorization;
        setState({ user: null, loading: false });
        return;
      }
      setState({
        user: { ...user, accessToken },
        loading: false,
      });
    } else {
      sessionStorage.removeItem(STORAGE_KEY.ACCESS);
      sessionStorage.removeItem(STORAGE_KEY.REFRESH);
      sessionStorage.removeItem(STORAGE_KEY.USER);
      delete axios.defaults.headers.common.Authorization;
      setState({ user: null, loading: false });
    }
  }, [setState]);

  useEffect(() => {
    checkUserSession();
  }, [checkUserSession]);

  const status = state.loading
    ? 'loading'
    : state.user
    ? 'authenticated'
    : 'unauthenticated';

  const memoizedValue = useMemo(
    () => ({
      user: state.user ? { ...state.user, role: state.user?.role ?? 'admin' } : null,
      checkUserSession,
      loading: status === 'loading',
      authenticated: status === 'authenticated',
      unauthenticated: status === 'unauthenticated',
    }),
    [checkUserSession, state.user, status]
  );

  return <AuthContext.Provider value={memoizedValue}>{children}</AuthContext.Provider>;
}