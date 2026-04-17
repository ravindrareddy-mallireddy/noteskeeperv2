"use client";

import { LogOut, NotebookPen } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export function SiteHeader() {
  const { isAuthenticated, mounted, logout } = useAuth();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <header className="page-shell">
      <div className="panel flex items-center justify-between px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-white shadow-glow">
            <NotebookPen className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-xl font-semibold">NotesKeeper</p>
            <p className="text-sm text-foreground/65">Notes that stay organized and shareable.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          {mounted && isAuthenticated ? (
            <>
              <ButtonLink href="/notes">Open app</ButtonLink>
              <Button variant="secondary" onClick={handleLogout} className="gap-2">
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <ButtonLink href="/auth" variant="secondary">
              Log in
            </ButtonLink>
          )}
        </div>
      </div>
    </header>
  );
}
