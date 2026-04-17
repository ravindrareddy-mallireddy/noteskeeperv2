"use client";

import { AuthGuard } from "@/components/auth/auth-guard";
import { BellDot, MoonStar, ShieldCheck, UserRound } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { ThemeToggle } from "@/components/ui/theme-toggle";

function SettingsContent() {
  const { currentUser } = useAuth();

  return (
    <main className="page-shell">
      <div className="mb-8">
        <p className="eyebrow">Preferences</p>
        <h1 className="mt-4 font-display text-4xl font-semibold">Settings</h1>
        <p className="mt-3 max-w-2xl text-foreground/70">
          Adjust how your workspace looks and review the profile currently stored in your browser.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <section className="panel p-5">
          <div className="flex items-center gap-3">
            <UserRound className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Profile</h2>
          </div>
          <div className="mt-4 text-sm leading-7 text-foreground/72">
            <p>Name: {currentUser?.name}</p>
            <p>Email: {currentUser?.email}</p>
            <p>Username support can be added to the auth schema and onboarding flow.</p>
          </div>
        </section>

        <section className="panel p-5">
          <div className="flex items-center gap-3">
            <MoonStar className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Appearance</h2>
          </div>
          <p className="mt-4 text-sm leading-7 text-foreground/72">
            The current implementation stores the theme in local storage and applies it globally.
          </p>
          <div className="mt-4">
            <ThemeToggle />
          </div>
        </section>

        <section className="panel p-5">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Security</h2>
          </div>
          <div className="mt-4 space-y-3 text-sm text-foreground/72">
            <p>Protected screens now use a client-side auth guard backed by local storage.</p>
            <p>Ownership and share permission checks belong in every protected API route.</p>
            <p className="inline-flex items-center gap-2">
              <BellDot className="h-4 w-4" />
              Add audit events and rate limiting in the backend phase.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function SettingsPage() {
  return (
    <AuthGuard>
      <SettingsContent />
    </AuthGuard>
  );
}
