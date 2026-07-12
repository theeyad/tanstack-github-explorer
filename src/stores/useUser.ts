import { create } from "zustand";
import { persist } from "zustand/middleware";

interface UserState {
  userName: string;
  setUserName: (userName: string) => void;
}

export const userStore = create<UserState>()(
  persist(
    (set) => ({
      userName: "",
      setUserName: (userName: string) => set({ userName: userName }),
    }),
    { name: "user-storage" },
  ),
);
