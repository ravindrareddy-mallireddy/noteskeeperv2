"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

export type StoredUser = {
  id: string;
  name: string;
  email: string;
  password: string;
};

export const USERS_STORAGE_KEY = "noteskeeper-users";

type SignupInput = {
  name: string;
  email: string;
  password: string;
};

type LoginInput = {
  email: string;
  password: string;
};

type AuthContextValue = {
  currentUser: StoredUser | null;
  mounted: boolean;
  isAuthenticated: boolean;
  login: (input: LoginInput) => { success: true } | { success: false; error: string };
  signup: (input: SignupInput) => { success: true } | { success: false; error: string };
  logout: () => void;
};

const SESSION_STORAGE_KEY = "noteskeeper-session";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readUsers() {
  const raw = window.localStorage.getItem(USERS_STORAGE_KEY);

  if (!raw) {
    return [] as StoredUser[];
  }

  try {
    const parsed = JSON.parse(raw) as StoredUser[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeUsers(users: StoredUser[]) {
  window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

function writeSession(user: StoredUser | null) {
  if (!user) {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    return;
  }

  window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<StoredUser | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const rawSession = window.localStorage.getItem(SESSION_STORAGE_KEY);

    if (rawSession) {
      try {
        setCurrentUser(JSON.parse(rawSession) as StoredUser);
      } catch {
        window.localStorage.removeItem(SESSION_STORAGE_KEY);
      }
    }

    setMounted(true);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      currentUser,
      mounted,
      isAuthenticated: Boolean(currentUser),
      login: ({ email, password }) => {
        const users = readUsers();
        const matchedUser = users.find(
          (user) => user.email.toLowerCase() === email.toLowerCase().trim() && user.password === password
        );

        if (!matchedUser) {
          return { success: false, error: "Invalid email or password." };
        }

        setCurrentUser(matchedUser);
        writeSession(matchedUser);
        return { success: true };
      },
      signup: ({ name, email, password }) => {
        const normalizedEmail = email.toLowerCase().trim();
        const users = readUsers();

        if (users.some((user) => user.email.toLowerCase() === normalizedEmail)) {
          return { success: false, error: "An account with that email already exists." };
        }

        const newUser: StoredUser = {
          id: crypto.randomUUID(),
          name: name.trim(),
          email: normalizedEmail,
          password
        };

        const nextUsers = [...users, newUser];
        writeUsers(nextUsers);
        writeSession(newUser);
        setCurrentUser(newUser);

        return { success: true };
      },
      logout: () => {
        setCurrentUser(null);
        writeSession(null);
      }
    }),
    [currentUser, mounted]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
