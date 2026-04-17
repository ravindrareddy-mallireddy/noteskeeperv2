import { AuthGuard } from "@/components/auth/auth-guard";
import { NoteEditor } from "@/components/notes/note-editor";

export default async function NoteDetailsPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <AuthGuard>
      <NoteEditor noteId={id} />
    </AuthGuard>
  );
}
