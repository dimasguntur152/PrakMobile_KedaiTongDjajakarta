import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

import { Session, User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";

export type UserRole = "admin" | "customer";

// 1. Menentukan data yang akan disimpan dalam AuthContext
interface AuthContextType {
  session: Session | null;
  user: User | null;
  role: UserRole;
  isAdmin: boolean;
  loading: boolean;
}

// 2. Membuat AuthContext
const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function resolveUserRole(user: User | null): Promise<UserRole> {
  if (!user) return "customer";

  if (user.app_metadata?.role === "admin") {
    return "admin";
  }

  try {
    const { data } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (data?.role === "admin") {
      return "admin";
    }
  } catch {
    // Fallback to customer if profiles table is not queried
  }

  return "customer";
}

// 3. Membuat AuthProvider
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<UserRole>("customer");
  const [loading, setLoading] = useState(true);

  // 4. Memantau perubahan status autentikasi Supabase
  useEffect(() => {
    let active = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      if (!active) return;

      const nextUser = nextSession?.user ?? null;
      const nextRole = await resolveUserRole(nextUser);

      if (!active) return;
      setSession(nextSession);
      setUser(nextUser);
      setRole(nextRole);
      setLoading(false);
    });

    // Membersihkan subscription ketika komponen dilepas
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // 5. Membagikan data autentikasi ke seluruh aplikasi
  return (
    <AuthContext.Provider
      value={{ session, user, role, isAdmin: role === "admin", loading }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// 6. Hook untuk menggunakan AuthContext
export function useAuth() {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider");
  }

  return context;
}
