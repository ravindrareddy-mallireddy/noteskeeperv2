import { AuthGuard } from "@/components/auth/auth-guard";
import { DashboardShell } from "@/components/notes/dashboard-shell";

export default function NotesPage() {
  return (
    <AuthGuard>
      <DashboardShell />
    </AuthGuard>
  );
}
