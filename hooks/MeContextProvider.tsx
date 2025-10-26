import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode
} from 'react';
import { useRootNavigationState, useRouter, usePathname } from 'expo-router';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { Alert } from 'react-native';

export type SignUpArgs = {
  email: string;
  password: string;
  name: string;
}

type MeContextType = {
  me: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signUp: (data: SignUpArgs) => Promise<void>;
  loadMe: () => void;
  logOut: () => Promise<void>;               // ✅ added
};

const MeContext = createContext<MeContextType | undefined>(undefined);

export const MeContextProvider = ({ children }: { children: ReactNode }) => {
  const rootNavigationState = useRootNavigationState();
  const [isLayoutReady, setIsLayoutReady] = useState(false);
  const [me, setMe] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  const setSession = async (data: {
    session: Session | null;
    user: User | null;
  }) => {
    if (data.session) {
      const { data: sessionData, error } = await supabase.auth.setSession({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token
      });

      if (!error) {
        setMe(sessionData.user);
        router.replace('/');
      } else {
        Alert.alert(error.message);
      }
    }
  }

  const loadMe = () => {
    setLoading(true);
    try {
      if (!me && pathname !== '/login' && pathname !== '/register' && rootNavigationState?.key)
        router.replace('/login');
    } catch (err) {
      console.warn('Failed to load me, going to login', err);
      setMe(null);
      if (pathname !== '/login') router.replace('/login');
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) Alert.alert(error.message);
    await setSession(data);
    setLoading(false);
  }

  const signUp = async ({ email, password, name }: SignUpArgs) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { display_name: name } },
    });

    if (error) {
      Alert.alert(error.message);
      return;
    }

    setMe(data.user);
    await setSession(data);
  }

  const logOut = async () => {
    try {
      setLoading(true);
      const { error } = await supabase.auth.signOut({ scope: 'global' });
      if (error) console.warn('signOut error:', error.message);
    } finally {
      setMe(null);
      setLoading(false);
      router.replace('/login');
    }
  };

  useEffect(() => {
    if (rootNavigationState?.key) {
      setIsLayoutReady(true);
    }
  }, [rootNavigationState]);

  useEffect(() => {
    if (isLayoutReady) {
      loadMe();
    }
  }, [pathname, isLayoutReady]);

  return (
    <MeContext.Provider value={{
      me,
      loading,
      login,
      signUp,
      loadMe,
      logOut,
    }}>
      {children}
    </MeContext.Provider>
  );
};

export const useMe = (): MeContextType => {
  const context = useContext(MeContext);
  if (context === undefined) {
    throw new Error('useMe must be used within a MeContextProvider');
  }
  return context;
};