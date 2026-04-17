"use client";

import { Moon, SunMedium } from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { mounted, theme, toggleTheme } = useTheme();

  return (
    <Button
      variant="secondary"
      onClick={toggleTheme}
      className="h-11 w-11 rounded-2xl px-0"
      aria-label={mounted && theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
      title={mounted && theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
    >
      {mounted && theme === "dark" ? (
        <SunMedium className="h-4 w-4" />
      ) : (
        <Moon className="h-4 w-4" />
      )}
    </Button>
  );
}
