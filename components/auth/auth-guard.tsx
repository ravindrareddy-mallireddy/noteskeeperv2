"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/auth-provider";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, mounted } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (mounted && !isAuthenticated) {
      router.replace(`/auth?next=${encodeURIComponent(pathname)}`);
    }
  }, [isAuthenticated, mounted, pathname, router]);

  if (!mounted || !isAuthenticated) {
    return (
      <main className="page-shell flex min-h-screen items-center justify-center">
        <div className="panel max-w-md p-8 text-center">
          <p className="eyebrow">Checking session</p>
          <h1 className="mt-4 font-display text-3xl font-semibold">Opening your workspace...</h1>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
