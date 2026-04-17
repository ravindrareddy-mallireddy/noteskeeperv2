"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CalendarClock, Dot, Redo2, Share2, Trash2, Undo2 } from "lucide-react";
import { type SharePermission, useNotes } from "@/components/providers/notes-provider";
import { Button } from "@/components/ui/button";

type DraftState = {
  title: string;
  content: string;
  categoryId: string;
};

function formatUpdatedAt(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

export function NoteEditor({ noteId }: { noteId: string }) {
  const {
    mounted,
    selectedNote,
    categories,
    canEditNote,
    updateNote,
    deleteNote,
    noteShares,
    shareNote,
    removeShare
  } = useNotes();
  const router = useRouter();
  const note = selectedNote(noteId);
  const editable = canEditNote(noteId);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [shareEmail, setShareEmail] = useState("");
  const [sharePermission, setSharePermission] = useState<SharePermission>("view");
  const [shareError, setShareError] = useState("");
  const [undoStack, setUndoStack] = useState<DraftState[]>([]);
  const [redoStack, setRedoStack] = useState<DraftState[]>([]);

  const currentDraft: DraftState = {
    title,
    content,
    categoryId
  };

  useEffect(() => {
    if (!note) {
      return;
    }

    setTitle(note.title);
    setContent(note.content);
    setCategoryId(note.categoryId ?? "");
    setUndoStack([]);
    setRedoStack([]);
  }, [note]);

  if (!mounted || !note) {
    return (
      <main className="page-shell flex min-h-screen items-center justify-center">
        <div className="panel max-w-md p-8 text-center">
          <p className="eyebrow">{mounted ? "Missing note" : "Loading note"}</p>
          <h1 className="mt-4 font-display text-3xl font-semibold">
            {mounted ? "That note could not be found." : "Opening editor..."}
          </h1>
          {mounted ? (
            <Link
              href="/notes"
              className="mt-6 inline-flex rounded-2xl bg-primary px-4 py-2.5 text-sm font-semibold text-white"
            >
              Back to notes
            </Link>
          ) : null}
        </div>
      </main>
    );
  }

  const pushHistory = () => {
    setUndoStack((current) => [...current, currentDraft]);
    setRedoStack([]);
  };

  const handleUndo = () => {
    setUndoStack((current) => {
      const previous = current.at(-1);
      if (!previous) {
        return current;
      }

      setRedoStack((redoCurrent) => [...redoCurrent, currentDraft]);
      setTitle(previous.title);
      setContent(previous.content);
      setCategoryId(previous.categoryId);
      return current.slice(0, -1);
    });
  };

  const handleRedo = () => {
    setRedoStack((current) => {
      const next = current.at(-1);
      if (!next) {
        return current;
      }

      setUndoStack((undoCurrent) => [...undoCurrent, currentDraft]);
      setTitle(next.title);
      setContent(next.content);
      setCategoryId(next.categoryId);
      return current.slice(0, -1);
    });
  };

  const handleSave = () => {
    updateNote(note.id, {
      title: title.trim() || "Untitled note",
      content,
      categoryId: categoryId || null
    });
    router.push("/notes");
  };

  const handleDelete = () => {
    const confirmed = window.confirm("Delete this note? This action cannot be undone.");
    if (!confirmed) {
      return;
    }

    deleteNote(note.id);
    router.push("/notes");
  };

  const handleShare = () => {
    setShareError("");
    const result = shareNote(note.id, shareEmail, sharePermission);
    if (!result.success) {
      setShareError(result.error);
      return;
    }

    setShareEmail("");
  };

  return (
    <div className="page-shell">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow">{note.categoryName ?? "Uncategorized"}</p>
          <h1 className="mt-4 font-display text-4xl font-semibold">{title || "Untitled note"}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-foreground/60">
            <span className="inline-flex items-center gap-2">
              <CalendarClock className="h-4 w-4" />
              Updated {formatUpdatedAt(note.updatedAt)}
            </span>
            <Dot className="h-4 w-4" />
            <span>{note.permission}</span>
            <Dot className="h-4 w-4" />
            <span>{note.collaborators} collaborators</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/notes" className="inline-flex items-center rounded-2xl bg-muted px-4 py-2.5 text-sm font-semibold">
            Back to notes
          </Link>
          {editable ? (
            <>
              <Button variant="secondary" className="gap-2" onClick={handleUndo} disabled={!undoStack.length}>
                <Undo2 className="h-4 w-4" />
                Undo
              </Button>
              <Button variant="secondary" className="gap-2" onClick={handleRedo} disabled={!redoStack.length}>
                <Redo2 className="h-4 w-4" />
                Redo
              </Button>
            </>
          ) : null}
          {note.permission === "Owner" ? (
            <Button variant="secondary" className="gap-2" onClick={handleShare}>
              <Share2 className="h-4 w-4" />
              Share
            </Button>
          ) : null}
          {editable ? <Button onClick={handleSave}>Save changes</Button> : null}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="panel p-6">
          <label className="block text-sm font-semibold text-foreground/65">Title</label>
          <input
            value={title}
            onChange={(event) => {
              pushHistory();
              setTitle(event.target.value);
            }}
            disabled={!editable}
            className="mt-3 w-full rounded-2xl border border-border/80 bg-card px-4 py-3 text-lg outline-none transition focus:border-primary/70 disabled:cursor-not-allowed disabled:opacity-60"
          />

          <label className="mt-6 block text-sm font-semibold text-foreground/65">Category</label>
          <select
            value={categoryId}
            onChange={(event) => {
              pushHistory();
              setCategoryId(event.target.value);
            }}
            disabled={!editable}
            className="mt-3 w-full rounded-2xl border border-border/80 bg-card px-4 py-3 outline-none transition focus:border-primary/70 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <option value="">Uncategorized</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <label className="mt-6 block text-sm font-semibold text-foreground/65">Content</label>
          <textarea
            value={content}
            onChange={(event) => {
              pushHistory();
              setContent(event.target.value);
            }}
            disabled={!editable}
            className="mt-3 min-h-[420px] w-full rounded-3xl border border-border/80 bg-card px-4 py-4 leading-7 outline-none transition focus:border-primary/70 disabled:cursor-not-allowed disabled:opacity-60"
          />
        </section>

        <aside className="space-y-4">
          <div className="panel p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-foreground/55">
              Note insights
            </p>
            <div className="mt-4 space-y-3 text-sm text-foreground/72">
              <p>Owner: {note.ownerName}</p>
              <p>Category: {note.categoryName ?? "Uncategorized"}</p>
              <p>Permission: {note.permission}</p>
            </div>
          </div>

          <div className="panel p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-foreground/55">
              Sharing
            </p>
            {note.permission === "Owner" ? (
              <>
                <input
                  value={shareEmail}
                  onChange={(event) => setShareEmail(event.target.value)}
                  placeholder="Teammate email"
                  className="mt-4 w-full rounded-2xl border border-border/80 bg-card px-3 py-2 outline-none focus:border-primary/70"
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
                  Update sharing
                </Button>
                {shareError ? <p className="mt-2 text-sm text-rose-600">{shareError}</p> : null}
              </>
            ) : (
              <p className="mt-4 text-sm text-foreground/72">Only the owner can change sharing.</p>
            )}

            <div className="mt-4 space-y-2 text-sm text-foreground/72">
              {noteShares(note.id).length ? (
                noteShares(note.id).map((share) => (
                  <div key={share.id} className="rounded-2xl bg-muted/50 p-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold">{share.name}</p>
                        <p>{share.email}</p>
                      </div>
                      <span className="text-xs uppercase tracking-[0.18em]">{share.permission}</span>
                    </div>
                    {note.permission === "Owner" ? (
                      <button
                        type="button"
                        onClick={() => removeShare(share.id)}
                        className="mt-2 text-rose-600"
                      >
                        Remove access
                      </button>
                    ) : null}
                  </div>
                ))
              ) : (
                <p>No one else has access yet.</p>
              )}
            </div>
          </div>

          {note.permission === "Owner" ? (
            <div className="panel p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-foreground/55">
                Danger zone
              </p>
              <Button variant="secondary" className="mt-4 w-full justify-center gap-2 text-rose-600" onClick={handleDelete}>
                <Trash2 className="h-4 w-4" />
                Delete note
              </Button>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
