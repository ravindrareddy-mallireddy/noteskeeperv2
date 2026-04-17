"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuth, type StoredUser, USERS_STORAGE_KEY } from "@/components/providers/auth-provider";

export type SharePermission = "view" | "edit";

export type StoredCategory = {
  id: string;
  name: string;
  color: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
};

export type StoredNote = {
  id: string;
  title: string;
  content: string;
  ownerId: string;
  categoryId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type StoredShare = {
  id: string;
  noteId: string;
  sharedWithUserId: string;
  permission: SharePermission;
  createdAt: string;
};

export type NoteView = StoredNote & {
  categoryName: string | null;
  collaborators: number;
  permission: "Owner" | "Can edit" | "Can view";
  ownerName: string;
  ownerEmail: string;
};

type NotesContextValue = {
  mounted: boolean;
  notes: NoteView[];
  ownedNotes: NoteView[];
  sharedNotes: NoteView[];
  categories: StoredCategory[];
  selectedNote: (id: string) => NoteView | null;
  noteShares: (noteId: string) => Array<StoredShare & { email: string; name: string }>;
  canEditNote: (noteId: string) => boolean;
  createNote: () => string | null;
  updateNote: (noteId: string, updates: { title?: string; content?: string; categoryId?: string | null }) => void;
  deleteNote: (noteId: string) => void;
  createCategory: (name: string, color: string) => { success: true } | { success: false; error: string };
  renameCategory: (categoryId: string, name: string) => { success: true } | { success: false; error: string };
  deleteCategory: (categoryId: string) => void;
  shareNote: (noteId: string, email: string, permission: SharePermission) => { success: true } | { success: false; error: string };
  removeShare: (shareId: string) => void;
};

const NOTES_STORAGE_KEY = "noteskeeper-notes";
const CATEGORIES_STORAGE_KEY = "noteskeeper-categories";
const SHARES_STORAGE_KEY = "noteskeeper-shares";

const defaultCategorySeeds = [
  { id: "cat-product", name: "Product", color: "#0f766e" },
  { id: "cat-personal", name: "Personal", color: "#e11d48" },
  { id: "cat-research", name: "Research", color: "#4f46e5" },
  { id: "cat-ops", name: "Ops", color: "#ca8a04" }
];

const defaultNoteSeeds = [
  {
    id: "launch-checklist",
    title: "Launch checklist",
    content:
      "Finalize onboarding copy, run the deployment checklist, confirm sharing permissions, and schedule smoke tests across desktop and mobile before launch day.",
    categorySeedId: "cat-ops"
  },
  {
    id: "customer-interviews",
    title: "Customer interview synthesis",
    content:
      "People want fast capture, lightweight structure, and frictionless sharing. Categories are helpful only when they feel optional instead of mandatory.",
    categorySeedId: "cat-research"
  },
  {
    id: "content-calendar",
    title: "Content calendar ideas",
    content:
      "Build a four-week content theme around thoughtful work, note organization, and team collaboration. Each week should tie into a product tutorial.",
    categorySeedId: "cat-product"
  }
];

const NotesContext = createContext<NotesContextValue | undefined>(undefined);

function readStorage<T>(key: string): T[] {
  const raw = window.localStorage.getItem(key);

  if (!raw) {
    return [];
  }

  try {
    const parsed = JSON.parse(raw) as T[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStorage<T>(key: string, value: T[]) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

function seedUserWorkspace(user: StoredUser, existingCategories: StoredCategory[], existingNotes: StoredNote[]) {
  const userCategories = existingCategories.filter((category) => category.ownerId === user.id);
  const userNotes = existingNotes.filter((note) => note.ownerId === user.id);

  if (userCategories.length || userNotes.length) {
    return {
      categories: existingCategories,
      notes: existingNotes
    };
  }

  const now = new Date().toISOString();
  const seededCategories = defaultCategorySeeds.map((seed) => ({
    id: `${user.id}-${seed.id}`,
    name: seed.name,
    color: seed.color,
    ownerId: user.id,
    createdAt: now,
    updatedAt: now
  }));

  const seededNotes = defaultNoteSeeds.map((seed, index) => ({
    id: `${user.id}-${seed.id}`,
    title: seed.title,
    content: seed.content,
    ownerId: user.id,
    categoryId: seededCategories[index]?.id ?? null,
    createdAt: now,
    updatedAt: now
  }));

  return {
    categories: [...existingCategories, ...seededCategories],
    notes: [...existingNotes, ...seededNotes]
  };
}

export function NotesProvider({ children }: { children: React.ReactNode }) {
  const { currentUser, mounted: authMounted } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [notesStore, setNotesStore] = useState<StoredNote[]>([]);
  const [categoriesStore, setCategoriesStore] = useState<StoredCategory[]>([]);
  const [sharesStore, setSharesStore] = useState<StoredShare[]>([]);

  useEffect(() => {
    if (!authMounted) {
      return;
    }

    const initialNotes = readStorage<StoredNote>(NOTES_STORAGE_KEY);
    const initialCategories = readStorage<StoredCategory>(CATEGORIES_STORAGE_KEY);
    const initialShares = readStorage<StoredShare>(SHARES_STORAGE_KEY);

    if (currentUser) {
      const seeded = seedUserWorkspace(currentUser, initialCategories, initialNotes);
      if (seeded.notes.length !== initialNotes.length) {
        writeStorage(NOTES_STORAGE_KEY, seeded.notes);
      }
      if (seeded.categories.length !== initialCategories.length) {
        writeStorage(CATEGORIES_STORAGE_KEY, seeded.categories);
      }
      setNotesStore(seeded.notes);
      setCategoriesStore(seeded.categories);
    } else {
      setNotesStore(initialNotes);
      setCategoriesStore(initialCategories);
    }

    setSharesStore(initialShares);
    setMounted(true);
  }, [authMounted, currentUser]);

  const users = useMemo(() => {
    if (typeof window === "undefined") {
      return [] as StoredUser[];
    }

    return readStorage<StoredUser>(USERS_STORAGE_KEY);
  }, [mounted, currentUser]);

  const value = useMemo<NotesContextValue>(() => {
    const currentUserId = currentUser?.id;
    const categories = categoriesStore.filter((category) => category.ownerId === currentUserId);
    const accessibleNotes = notesStore.filter((note) => {
      if (note.ownerId === currentUserId) {
        return true;
      }

      return sharesStore.some(
        (share) => share.noteId === note.id && share.sharedWithUserId === currentUserId
      );
    });

    const notes: NoteView[] = accessibleNotes
      .map((note) => {
        const category = categoriesStore.find((item) => item.id === note.categoryId) ?? null;
        const owner = users.find((item) => item.id === note.ownerId);
        const share = sharesStore.find(
          (item) => item.noteId === note.id && item.sharedWithUserId === currentUserId
        );
        const collaborators = sharesStore.filter((item) => item.noteId === note.id).length;
        const permission: NoteView["permission"] =
          note.ownerId === currentUserId
            ? "Owner"
            : share?.permission === "edit"
              ? "Can edit"
              : "Can view";

        return {
          ...note,
          categoryName: category?.name ?? null,
          collaborators,
          permission,
          ownerName: owner?.name ?? "Unknown",
          ownerEmail: owner?.email ?? "unknown@example.com"
        };
      })
      .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));

    const ownedNotes = notes.filter((note) => note.ownerId === currentUserId);
    const sharedNotes = notes.filter((note) => note.ownerId !== currentUserId);

    return {
      mounted,
      notes,
      ownedNotes,
      sharedNotes,
      categories,
      selectedNote: (id) => notes.find((note) => note.id === id) ?? null,
      noteShares: (noteId) =>
        sharesStore
          .filter((share) => share.noteId === noteId)
          .map((share) => {
            const user = users.find((item) => item.id === share.sharedWithUserId);

            return {
              ...share,
              email: user?.email ?? "Unknown",
              name: user?.name ?? "Unknown user"
            };
          }),
      canEditNote: (noteId) => {
        const note = notesStore.find((item) => item.id === noteId);

        if (!note || !currentUserId) {
          return false;
        }

        if (note.ownerId === currentUserId) {
          return true;
        }

        return sharesStore.some(
          (share) =>
            share.noteId === noteId &&
            share.sharedWithUserId === currentUserId &&
            share.permission === "edit"
        );
      },
      createNote: () => {
        if (!currentUserId) {
          return null;
        }

        const now = new Date().toISOString();
        const nextNote: StoredNote = {
          id: crypto.randomUUID(),
          title: "Untitled note",
          content: "",
          ownerId: currentUserId,
          categoryId: categories[0]?.id ?? null,
          createdAt: now,
          updatedAt: now
        };

        const nextNotes = [nextNote, ...notesStore];
        setNotesStore(nextNotes);
        writeStorage(NOTES_STORAGE_KEY, nextNotes);

        return nextNote.id;
      },
      updateNote: (noteId, updates) => {
        const nextNotes = notesStore.map((note) =>
          note.id === noteId
            ? {
                ...note,
                ...updates,
                updatedAt: new Date().toISOString()
              }
            : note
        );

        setNotesStore(nextNotes);
        writeStorage(NOTES_STORAGE_KEY, nextNotes);
      },
      deleteNote: (noteId) => {
        const note = notesStore.find((item) => item.id === noteId);

        if (!note || note.ownerId !== currentUserId) {
          return;
        }

        const nextNotes = notesStore.filter((item) => item.id !== noteId);
        const nextShares = sharesStore.filter((share) => share.noteId !== noteId);
        setNotesStore(nextNotes);
        setSharesStore(nextShares);
        writeStorage(NOTES_STORAGE_KEY, nextNotes);
        writeStorage(SHARES_STORAGE_KEY, nextShares);
      },
      createCategory: (name, color) => {
        if (!currentUserId) {
          return { success: false, error: "You must be logged in." };
        }

        const trimmedName = name.trim();
        if (!trimmedName) {
          return { success: false, error: "Category name is required." };
        }

        const exists = categories.some(
          (category) => category.name.toLowerCase() === trimmedName.toLowerCase()
        );

        if (exists) {
          return { success: false, error: "That category already exists." };
        }

        const now = new Date().toISOString();
        const nextCategory: StoredCategory = {
          id: crypto.randomUUID(),
          name: trimmedName,
          color,
          ownerId: currentUserId,
          createdAt: now,
          updatedAt: now
        };
        const nextCategories = [...categoriesStore, nextCategory];
        setCategoriesStore(nextCategories);
        writeStorage(CATEGORIES_STORAGE_KEY, nextCategories);
        return { success: true };
      },
      renameCategory: (categoryId, name) => {
        const trimmedName = name.trim();
        if (!trimmedName) {
          return { success: false, error: "Category name is required." };
        }

        const exists = categories.some(
          (category) =>
            category.id !== categoryId && category.name.toLowerCase() === trimmedName.toLowerCase()
        );

        if (exists) {
          return { success: false, error: "That category already exists." };
        }

        const nextCategories = categoriesStore.map((category) =>
          category.id === categoryId
            ? { ...category, name: trimmedName, updatedAt: new Date().toISOString() }
            : category
        );
        setCategoriesStore(nextCategories);
        writeStorage(CATEGORIES_STORAGE_KEY, nextCategories);
        return { success: true };
      },
      deleteCategory: (categoryId) => {
        const nextCategories = categoriesStore.filter((category) => category.id !== categoryId);
        const nextNotes = notesStore.map((note) =>
          note.categoryId === categoryId ? { ...note, categoryId: null, updatedAt: new Date().toISOString() } : note
        );
        setCategoriesStore(nextCategories);
        setNotesStore(nextNotes);
        writeStorage(CATEGORIES_STORAGE_KEY, nextCategories);
        writeStorage(NOTES_STORAGE_KEY, nextNotes);
      },
      shareNote: (noteId, email, permission) => {
        if (!currentUserId) {
          return { success: false, error: "You must be logged in." };
        }

        const note = notesStore.find((item) => item.id === noteId);
        const normalizedEmail = email.trim().toLowerCase();
        const user = users.find((item) => item.email.toLowerCase() === normalizedEmail);

        if (!note || note.ownerId !== currentUserId) {
          return { success: false, error: "Only the note owner can share this note." };
        }

        if (!user) {
          return { success: false, error: "That user does not exist yet." };
        }

        if (user.id === currentUserId) {
          return { success: false, error: "You already own this note." };
        }

        const existingShare = sharesStore.find(
          (share) => share.noteId === noteId && share.sharedWithUserId === user.id
        );

        const nextShares = existingShare
          ? sharesStore.map((share) =>
              share.id === existingShare.id ? { ...share, permission } : share
            )
          : [
              ...sharesStore,
              {
                id: crypto.randomUUID(),
                noteId,
                sharedWithUserId: user.id,
                permission,
                createdAt: new Date().toISOString()
              }
            ];

        setSharesStore(nextShares);
        writeStorage(SHARES_STORAGE_KEY, nextShares);
        return { success: true };
      },
      removeShare: (shareId) => {
        const nextShares = sharesStore.filter((share) => share.id !== shareId);
        setSharesStore(nextShares);
        writeStorage(SHARES_STORAGE_KEY, nextShares);
      }
    };
  }, [mounted, currentUser, categoriesStore, notesStore, sharesStore, users]);

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
}

export function useNotes() {
  const context = useContext(NotesContext);

  if (!context) {
    throw new Error("useNotes must be used within NotesProvider");
  }

  return context;
}
