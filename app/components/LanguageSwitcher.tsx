"use client";

import { Button } from "@/components/ui/button";
import type { Language } from "@/app/lib/translations";

interface LanguageSwitcherProps {
  language: Language;
  label: string;
  englishLabel: string;
  serbianLabel: string;
  onLanguageChange: (language: Language) => void;
}

export function LanguageSwitcher({
  language,
  label,
  englishLabel,
  serbianLabel,
  onLanguageChange,
}: LanguageSwitcherProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex rounded-xl border border-border bg-card/70 p-1 shadow-sm backdrop-blur"
    >
      <Button
        type="button"
        size="xs"
        variant={language === "en" ? "secondary" : "ghost"}
        aria-pressed={language === "en"}
        title={englishLabel}
        onClick={() => onLanguageChange("en")}
        className="min-w-9 rounded-lg"
      >
        EN
      </Button>
      <Button
        type="button"
        size="xs"
        variant={language === "sr" ? "secondary" : "ghost"}
        aria-pressed={language === "sr"}
        title={serbianLabel}
        onClick={() => onLanguageChange("sr")}
        className="min-w-9 rounded-lg"
      >
        SR
      </Button>
    </div>
  );
}
