"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FolderPlus,
  LogOut,
  NotebookPen,
  Search,
  Settings,
  Share2,
  Sparkles,
  Trash2
} from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { type SharePermission, useNotes } from "@/components/providers/notes-provider";
import { Button, ButtonLink } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";

function formatUpdatedAt(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

const categoryColors = ["#0f766e", "#e11d48", "#4f46e5", "#ca8a04", "#f97316", "#0891b2"];

export function DashboardShell({ selectedNoteId }: { selectedNoteId?: string }) {
  const { logout, currentUser } = useAuth();
  const {
    mounted,
    notes,
    categories,
    selectedNote,
    noteShares,
    createNote,
    deleteNote,
    createCategory,
    renameCategory,
    deleteCategory,
    shareNote
  } = useNotes();
  const router = useRouter();
  const [activeCategoryId, setActiveCategoryId] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [shareEmail, setShareEmail] = useState("");
  const [sharePermission, setSharePermission] = useState<SharePermission>("view");
  const [shareError, setShareError] = useState("");

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const filteredNotes = useMemo(() => {
    return notes.filter((note) => {
      const matchesCategory = activeCategoryId === "all" || note.categoryId === activeCategoryId;
      const haystack = `${note.title} ${note.content}`.toLowerCase();
      const matchesSearch = haystack.includes(search.trim().toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategoryId, notes, search]);

  const activeNote =
    (selectedNoteId ? selectedNote(selectedNoteId) : null) ??
    filteredNotes[0] ??
    notes[0] ??
    null;

  const handleCreateNote = () => {
    const noteId = createNote();
    if (noteId) {
      router.push(`/notes/${noteId}`);
    }
  };

  const handleCreateCategory = () => {
    setCategoryError("");
    const color = categoryColors[categories.length % categoryColors.length];
    const result = createCategory(newCategoryName, color);

    if (!result.success) {
      setCategoryError(result.error);
      return;
    }

    setNewCategoryName("");
  };

  const handleRenameCategory = (categoryId: string, currentName: string) => {
    const nextName = window.prompt("Rename category", currentName);
    if (!nextName) {
      return;
    }

    const result = renameCategory(categoryId, nextName);
    if (!result.success) {
      window.alert(result.error);
    }
  };

  const handleDeleteNote = (noteId: string) => {
    const confirmed = window.confirm("Delete this note? This action cannot be undone.");
    if (!confirmed) {
      return;
    }

    deleteNote(noteId);
    if (selectedNoteId === noteId) {
      router.push("/notes");
    }
  };

  const handleShare = () => {
    if (!activeNote) {
      return;
    }

    setShareError("");
    const result = shareNote(activeNote.id, shareEmail, sharePermission);
    if (!result.success) {
      setShareError(result.error);
      return;
    }

    setShareEmail("");
  };

  const categoryItems = [
    {
      id: "all",
      name: "All notes",
      color: "#f97316",
      count: notes.length
    },
    ...categories.map((category) => ({
      ...category,
      count: notes.filter((note) => note.categoryId === category.id).length
    }))
  ];

  if (!mounted) {
    return (
      <main className="page-shell flex min-h-screen items-center justify-center">
        <div className="panel max-w-md p-8 text-center">
          <p className="eyebrow">Loading notes</p>
          <h1 className="mt-4 font-display text-3xl font-semibold">Preparing your workspace...</h1>
        </div>
      </main>
    );
  }

  return (
    <div className="page-shell">
      <div className="mb-6 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-white shadow-glow">
              <NotebookPen className="h-5 w-5" />
            </span>
            <span>
              <span className="block font-display text-xl font-semibold">NotesKeeper</span>
              <span className="block text-sm text-foreground/65">Back to home</span>
            </span>
          </Link>
          <div className="flex flex-wrap gap-3">
            <ThemeToggle />
            <Button variant="secondary" className="gap-2" onClick={() => activeNote && setShareEmail(activeNote.ownerEmail === currentUser?.email ? "" : activeNote.ownerEmail)}>
              <Share2 className="h-4 w-4" />
              Share note
            </Button>
            <Button className="gap-2" onClick={handleCreateNote}>
              <Sparkles className="h-4 w-4" />
              New note
            </Button>
          </div>
        </div>
        <div>
          <p className="eyebrow">Workspace</p>
          <h1 className="mt-4 font-display text-4xl font-semibold">Your notes, kept in rhythm.</h1>
          <p className="mt-3 max-w-2xl text-base text-foreground/70">
            Create, organize, edit, and share notes with categories that keep the workspace tidy.
          </p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)_360px]">
        <aside className="panel p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-foreground/55">
                Categories
              </p>
              <p className="mt-2 text-sm text-foreground/70">Create, rename, and filter by category.</p>
            </div>
            <FolderPlus className="h-5 w-5 text-primary" />
          </div>

          <div className="mt-4 flex gap-2">
            <input
              value={newCategoryName}
              onChange={(event) => setNewCategoryName(event.target.value)}
              placeholder="New category"
              className="w-full rounded-2xl border border-border/80 bg-card px-3 py-2 text-sm outline-none focus:border-primary/70"
            />
            <Button onClick={handleCreateCategory} className="px-3">
              Add
            </Button>
          </div>
          {categoryError ? <p className="mt-2 text-sm text-rose-600">{categoryError}</p> : null}

          <div className="mt-6 space-y-2">
            {categoryItems.map((category) => {
              const active = category.id === activeCategoryId;

              return (
                <div
                  key={category.id}
                  className={cn(
                    "rounded-2xl px-4 py-3 transition",
                    active ? "bg-primary text-white" : "bg-muted/50"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setActiveCategoryId(category.id)}
                    className="flex w-full items-center justify-between text-left"
                  >
                    <span className="flex items-center gap-3">
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: active ? "#fff" : category.color }}
                      />
                      {category.name}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-xs font-semibold",
                        active ? "bg-white/20 text-white" : "bg-card text-foreground/70"
                      )}
                    >
                      {category.count}
                    </span>
                  </button>
                  {"ownerId" in category ? (
                    <div className="mt-3 flex gap-2 text-xs">
                      <button type="button" onClick={() => handleRenameCategory(category.id, category.name)}>
                        Rename
                      </button>
                      <button type="button" onClick={() => deleteCategory(category.id)}>
                        Delete
                      </button>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          <div className="mt-8 rounded-3xl bg-accent/70 p-4">
            <p className="text-sm font-semibold">Quick links</p>
            <div className="mt-3 flex flex-col gap-2 text-sm text-foreground/75">
              <Link href="/shared" className="flex items-center gap-2 hover:text-foreground">
                <Share2 className="h-4 w-4" />
                Shared with me
              </Link>
              <Link href="/settings" className="flex items-center gap-2 hover:text-foreground">
                <Settings className="h-4 w-4" />
                Settings
              </Link>
              <button type="button" onClick={handleLogout} className="flex items-center gap-2 text-left hover:text-foreground">
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            </div>
          </div>
        </aside>

        <section className="panel p-4">
          <div className="flex flex-col gap-4 border-b border-border/70 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3 rounded-2xl bg-muted/60 px-4 py-3 sm:w-[320px]">
              <Search className="h-4 w-4 text-foreground/60" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search notes by title or content"
                className="w-full bg-transparent text-sm outline-none"
              />
            </div>
            <div className="text-sm text-foreground/65">
              {filteredNotes.length} note{filteredNotes.length === 1 ? "" : "s"} visible
            </div>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {filteredNotes.map((note) => {
              const active = selectedNoteId ? note.id === selectedNoteId : note.id === activeNote?.id;

              return (
                <div
                  key={note.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => router.push(`/notes/${note.id}`)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      router.push(`/notes/${note.id}`);
                    }
                  }}
                  className={cn(
                    "cursor-pointer rounded-3xl border p-5 transition",
                    active ? "border-primary/60 bg-primary/10 shadow-glow" : "border-border/80 bg-card/70"
                  )}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="block min-w-0 flex-1">
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground/50">
                        {note.categoryName ?? "Uncategorized"}
                      </p>
                      <h2 className="mt-2 text-lg font-semibold">{note.title}</h2>
                    </div>
                    <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-foreground/70">
                      {note.permission}
                    </span>
                  </div>
                  <p className="mt-3 line-clamp-4 text-sm leading-6 text-foreground/72">{note.content || "No content yet."}</p>
                  <div className="mt-5 flex items-center justify-between text-sm text-foreground/55">
                    <span>{formatUpdatedAt(note.updatedAt)}</span>
                    <span>{note.collaborators} collaborators</span>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <ButtonLink
                      href={`/notes/${note.id}`}
                      variant="secondary"
                      className="relative z-10"
                    >
                      Open
                    </ButtonLink>
                    {note.permission === "Owner" ? (
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleDeleteNote(note.id);
                        }}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>

          {!filteredNotes.length ? (
            <div className="mt-6 rounded-3xl bg-muted/50 p-6 text-sm text-foreground/70">
              No notes match this filter yet. Create a new note or switch categories.
            </div>
          ) : null}
        </section>

        <aside className="panel p-5">
          {activeNote ? (
            <>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-[0.22em] text-foreground/55">
                    Active note
                  </p>
                  <h2 className="mt-2 text-2xl font-semibold">{activeNote.title}</h2>
                </div>
                <ButtonLink href={`/notes/${activeNote.id}`} variant="secondary">
                  Open editor
                </ButtonLink>
              </div>
              <div className="mt-5 rounded-3xl bg-muted/55 p-4 text-sm leading-7 text-foreground/78">
                {activeNote.content || "This note is empty. Open it to start writing."}
              </div>
              <div className="mt-5 grid gap-3 text-sm">
                <div className="rounded-2xl bg-card/70 p-4">
                  <p className="font-semibold">Owner</p>
                  <p className="mt-2 text-foreground/68">{activeNote.ownerName}</p>
                </div>
                <div className="rounded-2xl bg-card/70 p-4">
                  <p className="font-semibold">Share this note</p>
                  {activeNote.permission === "Owner" ? (
                    <>
                      <input
                        value={shareEmail}
                        onChange={(event) => setShareEmail(event.target.value)}
                        placeholder="Teammate email"
                        className="mt-3 w-full rounded-2xl border border-border/80 bg-card px-3 py-2 outline-none focus:border-primary/70"
                      />
                      <select
                        value={sharePermission}
                        onChange={(event) => setSharePermission(event.target.value as SharePermission)}
                        className="mt-3 w-full rounded-2xl border border-border/80 bg-card px-3 py-2 outline-none focus:border-primary/70"
                      >
                        <option value="view">Can view</option>
                        <option value="edit">Can edit</option>
                      </select>
                      <Button onClick={handleShare} className="mt-3 w-full justify-center">
                        Share note
                      </Button>
                      {shareError ? <p className="mt-2 text-rose-600">{shareError}</p> : null}
                    </>
                  ) : (
                    <p className="mt-2 text-foreground/68">Only the owner can manage sharing.</p>
                  )}
                </div>
                <div className="rounded-2xl bg-card/70 p-4">
                  <p className="font-semibold">Shared with</p>
                  <div className="mt-2 space-y-2 text-foreground/68">
                    {noteShares(activeNote.id).length ? (
                      noteShares(activeNote.id).map((share) => (
                        <div key={share.id} className="flex items-center justify-between gap-3">
                          <span>
                            {share.name} · {share.permission}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p>No one else has access yet.</p>
                    )}
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-3xl bg-muted/55 p-6 text-sm text-foreground/70">
              No active note yet. Create one to get started.
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
