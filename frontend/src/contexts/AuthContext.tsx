import React from "react";
import { useAuth } from "../hooks/useAuth";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const auth = useAuth(); // runs once here and is shared

  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>;
}
