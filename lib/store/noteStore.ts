import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CreateNoteFormValues } from "@/types/note";

interface NoteStore {
  draft: CreateNoteFormValues;
  setDraft: (note: Partial<CreateNoteFormValues>) => void;
  clearDraft: () => void;
}

const initialDraft: CreateNoteFormValues = {
  title: "",
  content: "",
  tag: "Todo",
};

export const useNoteStore = create<NoteStore>()(
  persist(
    (set) => ({
      draft: initialDraft,
      setDraft: (note) =>
        set((state) => ({ draft: { ...state.draft, ...note } })),
      clearDraft: () => set({ draft: initialDraft }),
    }),
    {
      name: "note-draft",
      partialize: (state) => ({ draft: state.draft }),
    },
  ),
);
