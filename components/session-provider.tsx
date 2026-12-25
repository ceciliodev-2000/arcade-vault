"use client";

import { createContext, useContext, useState } from "react";

export type User = { name: string } | null;

type Session = {
  user: User;
  login: (user: User) => void;
  signOut: () => void;
};

const SessionContext = createContext<Session | null>(null);

// Sesión falsa en memoria: se pierde al recargar la página.
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(null);
  const signOut = () => setUser(null);

  return (
    <SessionContext value={{ user, login: setUser, signOut }}>
      {children}
    </SessionContext>
  );
}

export function useSession() {
  const session = useContext(SessionContext);
  if (!session) {
    throw new Error("useSession necesita un SessionProvider");
  }
  return session;
}
