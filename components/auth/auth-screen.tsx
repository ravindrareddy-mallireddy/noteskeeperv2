"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, LockKeyhole, Mail, NotebookPen, UserRound } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";

type Mode = "login" | "signup";

export function AuthScreen() {
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const { isAuthenticated, mounted, login, signup } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/notes";

  useEffect(() => {
    if (mounted && isAuthenticated) {
      router.replace(nextPath);
    }
  }, [isAuthenticated, mounted, nextPath, router]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password.trim() || (mode === "signup" && !name.trim())) {
      setError("Please complete all required fields.");
      return;
    }

    const result =
      mode === "signup"
        ? signup({ name, email, password })
        : login({ email, password });

    if (!result.success) {
      setError(result.error);
      return;
    }

    router.replace(nextPath);
  };

  return (
    <main className="page-shell flex min-h-screen items-center py-10">
      <div className="grid w-full gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <section className="panel flex flex-col justify-between p-8">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-semibold text-foreground/65 transition hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to home
            </Link>
            <p className="eyebrow">{mode === "login" ? "Welcome back" : "Create your account"}</p>
            <h1 className="mt-5 font-display text-5xl font-semibold leading-tight">
              {mode === "login"
                ? "Sign in and keep your notes in one place."
                : "Create an account and jump straight into your notes."}
            </h1>
            <p className="mt-5 max-w-xl text-base leading-8 text-foreground/72">
              Organize your notes, return to them faster, and keep everything in one calm workspace.
            </p>
          </div>
          <div className="mt-8 grid gap-3 text-sm text-foreground/70">
            <div className="rounded-3xl bg-muted/60 p-4">Write, organize, and revisit notes with less friction.</div>
            <div className="rounded-3xl bg-muted/60 p-4">Move from sign in straight into your dashboard.</div>
          </div>
        </section>

        <section className="panel p-6 sm:p-8">
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-primary text-white">
                <NotebookPen className="h-5 w-5" />
              </div>
              <div>
                <p className="font-display text-xl font-semibold">NotesKeeper</p>
                <p className="text-sm text-foreground/65">Welcome to your notes workspace</p>
              </div>
            </div>
            <ThemeToggle />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                mode === "login" ? "bg-primary text-white" : "bg-muted text-foreground/80"
              }`}
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError("");
              }}
              className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                mode === "signup" ? "bg-primary text-white" : "bg-muted text-foreground/80"
              }`}
            >
              Create account
            </button>
          </div>

          <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
            {mode === "signup" ? (
              <label className="block">
                <span className="mb-2 block text-sm font-semibold text-foreground/72">Name</span>
                <div className="flex items-center gap-3 rounded-2xl border border-border/80 bg-card px-4 py-3">
                  <UserRound className="h-4 w-4 text-foreground/45" />
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your name"
                    className="w-full bg-transparent outline-none"
                  />
                </div>
              </label>
            ) : null}

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-foreground/72">Email</span>
              <div className="flex items-center gap-3 rounded-2xl border border-border/80 bg-card px-4 py-3">
                <Mail className="h-4 w-4 text-foreground/45" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full bg-transparent outline-none"
                />
              </div>
            </label>

            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-foreground/72">Password</span>
              <div className="flex items-center gap-3 rounded-2xl border border-border/80 bg-card px-4 py-3">
                <LockKeyhole className="h-4 w-4 text-foreground/45" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter a secure password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full bg-transparent outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  className="text-foreground/55 transition hover:text-foreground"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            {error ? (
              <div className="rounded-2xl border border-rose-300/70 bg-rose-100/70 px-4 py-3 text-sm text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/10 dark:text-rose-200">
                {error}
              </div>
            ) : null}

            <Button type="submit" className="w-full justify-center py-3">
              {mode === "login" ? "Log in to NotesKeeper" : "Create account"}
            </Button>
          </form>
        </section>
      </div>
    </main>
  );
}
