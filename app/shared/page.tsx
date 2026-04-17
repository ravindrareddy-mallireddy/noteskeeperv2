"use client";

import Link from "next/link";
import { AuthGuard } from "@/components/auth/auth-guard";
import { ArrowUpRight, Users } from "lucide-react";
import { useNotes } from "@/components/providers/notes-provider";

function formatUpdatedAt(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(value));
}

function SharedContent() {
  const { mounted, sharedNotes } = useNotes();

  if (!mounted) {
    return null;
  }

  return (
    <main className="page-shell">
      <div className="mb-8">
        <p className="eyebrow">Shared workspace</p>
        <h1 className="mt-4 font-display text-4xl font-semibold">Notes shared with you</h1>
        <p className="mt-3 max-w-2xl text-foreground/70">
          Open shared notes here and keep owner-owned notes separate from collaboration work.
        </p>
      </div>

      <div className="grid gap-4">
        {sharedNotes.length ? (
          sharedNotes.map((note) => (
            <article key={note.id} className="panel flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
              <div>
                <div className="flex items-center gap-3">
                  <p className="text-xl font-semibold">{note.title}</p>
                  <span className="rounded-full bg-muted px-3 py-1 text-xs font-semibold text-foreground/70">
                    {note.permission}
                  </span>
                </div>
                <p className="mt-2 text-sm text-foreground/68">
                  {note.content || "This shared note does not have any content yet."}
                </p>
                <p className="mt-3 inline-flex items-center gap-2 text-sm text-foreground/60">
                  <Users className="h-4 w-4" />
                  Shared by {note.ownerName} · Updated {formatUpdatedAt(note.updatedAt)}
                </p>
              </div>
              <Link href={`/notes/${note.id}`} className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
                Open note
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </article>
          ))
        ) : (
          <div className="panel p-6 text-sm text-foreground/70">No notes have been shared with you yet.</div>
        )}
      </div>
    </main>
  );
}

export default function SharedPage() {
  return (
    <AuthGuard>
      <SharedContent />
    </AuthGuard>
  );
}
