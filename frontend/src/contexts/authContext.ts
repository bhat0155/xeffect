import { createContext } from "react";
import type { HabitState } from "../types/habit";

export type AuthContextValue = {
    loading: boolean,
    isAuthed: boolean,
    myState: HabitState | null,
    refreshAuth: ()=>Promise<void>
    setMyState: (next: HabitState | null)=> void;
}

export const AuthContext = createContext<AuthContextValue|null>(null);
