import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/providers/auth-provider";
import { NotesProvider } from "@/components/providers/notes-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";

export const metadata: Metadata = {
  title: "NotesKeeper",
  description: "A modern note workspace with categories, sharing, and theme-aware collaboration."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans" suppressHydrationWarning>
        <ThemeProvider>
          <AuthProvider>
            <NotesProvider>{children}</NotesProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
