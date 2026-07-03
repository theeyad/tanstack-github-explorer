import { create } from "zustand";

export const useUser = create(() => ({
  userName: "",
}));
