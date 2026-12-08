import { cookies } from "next/headers";
import type { Note, NotesResponse } from "@/types/note";
import type { User } from "@/types/user";
import { api } from "./api";

const getCookieHeader = async () => {
  const cookieStore = await cookies();
  return { Cookie: cookieStore.toString() };
};

export const fetchNotes = async (
  search: string,
  page: number,
  tag?: string,
): Promise<NotesResponse> => {
  const { data } = await api.get<NotesResponse>("/notes", {
    params: {
      search,
      page,
      perPage: 12,
      tag: tag && tag.toLowerCase() !== "all" ? tag : undefined,
    },
    headers: await getCookieHeader(),
  });
  return data;
};

export const fetchNoteById = async (noteId: Note["id"]): Promise<Note> => {
  const { data } = await api.get<Note>(`/notes/${noteId}`, {
    headers: await getCookieHeader(),
  });
  return data;
};

interface CheckSessionResponse {
  success: boolean;
}

export const checkSession = async () => {
  return api.get<CheckSessionResponse>("/auth/session", {
    headers: await getCookieHeader(),
  });
};

export const getMe = async (): Promise<User> => {
  const { data } = await api.get<User>("/users/me", {
    headers: await getCookieHeader(),
  });
  return data;
};
