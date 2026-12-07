'use client';

import { usePathname } from 'next/navigation';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useCart } from '@/context/CartContext';
import {
  fetchFavourites,
  fetchProfile,
  loginUser,
  logoutUser,
  registerUser,
  toggleFavourite,
} from '@/lib/api';
import type {
  ApiResult,
  AuthUserBrief,
  LoginPayload,
  RegisterPayload,
  ToggleFavouriteResponse,
  UserProfile,
} from '@/types/api';

export interface AuthContextValue {
  user: UserProfile | null;
  isLoading: boolean;
  favouriteIds: Set<number>;
  login: (payload: LoginPayload) => Promise<ApiResult<AuthUserBrief>>;
  register: (payload: RegisterPayload) => Promise<ApiResult<AuthUserBrief>>;
  logout: () => Promise<ApiResult<{ detail: string }>>;
  refreshProfile: () => Promise<ApiResult<UserProfile>>;
  toggleFavouriteItem: (
    productId: number,
  ) => Promise<ApiResult<ToggleFavouriteResponse>>;
  shouldBypassAuthGuard: (currentPath: string) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { refreshCart } = useCart();
  const pathname = usePathname();

  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [favouriteIds, setFavouriteIds] = useState<Set<number>>(
    () => new Set(),
  );
  const loggingOutPathRef = useRef<string | null>(null);

  useEffect(() => {
    if (
      loggingOutPathRef.current !== null &&
      loggingOutPathRef.current !== pathname
    ) {
      loggingOutPathRef.current = null;
    }
  }, [pathname]);

  const shouldBypassAuthGuard = useCallback((currentPath: string): boolean => {
    return loggingOutPathRef.current === currentPath;
  }, []);

  const refreshProfile = useCallback(async (): Promise<
    ApiResult<UserProfile>
  > => {
    const profileResult = await fetchProfile();

    if (profileResult.status === 401 || profileResult.status === 403) {
      setUser(null);
      setFavouriteIds(new Set());
      setIsLoading(false);
      return {
        data: null,
        error: null,
        status: profileResult.status,
        conflict: null,
        fieldErrors: null,
      };
    }

    if (profileResult.data) {
      const favResult = await fetchFavourites();
      setUser(profileResult.data);
      if (favResult.data) {
        setFavouriteIds(new Set(favResult.data.map((item) => item.id)));
      }
      setIsLoading(false);
      return profileResult;
    }

    setUser(null);
    setFavouriteIds(new Set());
    setIsLoading(false);
    return profileResult;
  }, []);

  useEffect(() => {
    let active = true;

    async function loadInitialAuth() {
      const profileResult = await fetchProfile();
      if (!active) return;

      if (profileResult.status === 401 || profileResult.status === 403) {
        setUser(null);
        setFavouriteIds(new Set());
        setIsLoading(false);
        return;
      }

      if (profileResult.data) {
        const favResult = await fetchFavourites();
        if (!active) return;
        setUser(profileResult.data);
        if (favResult.data) {
          setFavouriteIds(new Set(favResult.data.map((item) => item.id)));
        }
        setIsLoading(false);
        return;
      }

      setUser(null);
      setFavouriteIds(new Set());
      setIsLoading(false);
    }

    void loadInitialAuth();
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(
    async (payload: LoginPayload): Promise<ApiResult<AuthUserBrief>> => {
      loggingOutPathRef.current = null;
      const result = await loginUser(payload);
      if (!result.error && result.data) {
        await Promise.all([refreshProfile(), refreshCart()]);
      }
      return result;
    },
    [refreshCart, refreshProfile],
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<ApiResult<AuthUserBrief>> => {
      loggingOutPathRef.current = null;
      const result = await registerUser(payload);
      if (!result.error && result.data) {
        await Promise.all([refreshProfile(), refreshCart()]);
      }
      return result;
    },
    [refreshCart, refreshProfile],
  );

  const logout = useCallback(async (): Promise<
    ApiResult<{ detail: string }>
  > => {
    loggingOutPathRef.current =
      typeof window !== 'undefined' ? window.location.pathname : null;
    const result = await logoutUser();
    setUser(null);
    setFavouriteIds(new Set());
    await refreshCart();
    return result;
  }, [refreshCart]);

  const toggleFavouriteItem = useCallback(
    async (productId: number): Promise<ApiResult<ToggleFavouriteResponse>> => {
      const result = await toggleFavourite(productId);

      if (result.status === 401 || result.status === 403) {
        setUser(null);
        setFavouriteIds(new Set());
        return result;
      }

      if (result.data) {
        const isAdded = result.data.status === 'added';
        setFavouriteIds((prevIds) => {
          const next = new Set(prevIds);
          if (isAdded) {
            next.add(productId);
          } else {
            next.delete(productId);
          }
          return next;
        });
        setUser((prevUser) => {
          if (!prevUser) return null;
          return {
            ...prevUser,
            favourites_count: Math.max(
              0,
              prevUser.favourites_count + (isAdded ? 1 : -1),
            ),
          };
        });
      }

      return result;
    },
    [],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      favouriteIds,
      login,
      register,
      logout,
      refreshProfile,
      toggleFavouriteItem,
      shouldBypassAuthGuard,
    }),
    [
      user,
      isLoading,
      favouriteIds,
      login,
      register,
      logout,
      refreshProfile,
      toggleFavouriteItem,
      shouldBypassAuthGuard,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
