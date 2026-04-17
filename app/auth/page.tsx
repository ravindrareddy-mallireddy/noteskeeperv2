import { Suspense } from "react";
import { AuthScreen } from "@/components/auth/auth-screen";

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <main className="page-shell flex min-h-screen items-center justify-center">
          <div className="panel max-w-md p-8 text-center">
            <p className="eyebrow">Loading</p>
            <h1 className="mt-4 font-display text-3xl font-semibold">Preparing authentication...</h1>
          </div>
        </main>
      }
    >
      <AuthScreen />
    </Suspense>
  );
}
