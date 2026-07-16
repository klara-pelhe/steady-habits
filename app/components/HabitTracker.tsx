"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  BriefcaseBusiness,
  ChefHat,
  Dumbbell,
  HeartPulse,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import { LanguageSwitcher } from "@/app/components/LanguageSwitcher";
import { ThemeToggle } from "@/app/components/ThemeToggle";
import {
  CATEGORY_IDS,
  isCategoryId,
  PRIMARY_CATEGORY_IDS,
  SECONDARY_CATEGORY_IDS,
  type CategoryId,
} from "@/app/lib/categories";
import { TRANSLATIONS, type Language } from "@/app/lib/translations";
import { Button } from "@/components/ui/button";

export interface Habit {
  id: string;
  name: string;
  categoryId: CategoryId;
  completedDates: string[];
  createdAt: string;
}

const STORAGE_KEY = "steady-habits:v1";
const LANGUAGE_STORAGE_KEY = "steady-habits:language:v1";
const MAX_HABIT_LENGTH = 60;

const CATEGORY_ICONS: Record<CategoryId, LucideIcon> = {
  work: BriefcaseBusiness,
  fitness: Dumbbell,
  cooking: ChefHat,
  wellbeing: HeartPulse,
  learning: BookOpen,
  personal: UserRound,
};

const CATEGORY_STYLES: Record<CategoryId, string> = {
  work: "bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  fitness: "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
  cooking: "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  wellbeing: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  learning: "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  personal: "bg-sage-100 text-sage-700 dark:bg-sage-900 dark:text-sage-300",
};

function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isStoredHabit(value: unknown) {
  if (!value || typeof value !== "object") return false;

  const habit = value as Record<string, unknown>;
  return (
    typeof habit.id === "string" &&
    typeof habit.name === "string" &&
    typeof habit.createdAt === "string" &&
    Array.isArray(habit.completedDates) &&
    habit.completedDates.every((date) => typeof date === "string")
  );
}

function readSavedHabits(): Habit[] {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];

    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(isStoredHabit).map((value) => {
      const habit = value as Omit<Habit, "categoryId"> & {
        categoryId?: unknown;
      };

      return {
        id: habit.id,
        name: habit.name,
        completedDates: habit.completedDates,
        createdAt: habit.createdAt,
        categoryId: isCategoryId(habit.categoryId)
          ? habit.categoryId
          : "personal",
      };
    });
  } catch {
    return [];
  }
}

function readSavedLanguage(): Language {
  const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
  return saved === "sr" ? "sr" : "en";
}

export default function HabitTracker() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [language, setLanguage] = useState<Language>("en");
  const [newHabit, setNewHabit] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryId>("personal");
  const [hasError, setHasError] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const today = getLocalDateKey();
  const copy = TRANSLATIONS[language];

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setHabits(readSavedHabits());
      setLanguage(readSavedLanguage());
      setIsHydrated(true);
    }, 0);

    return () => window.clearTimeout(timeout);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    document.documentElement.lang = language === "sr" ? "sr-Latn" : "en";
  }, [habits, isHydrated, language]);

  const completedCount = useMemo(
    () => habits.filter((habit) => habit.completedDates.includes(today)).length,
    [habits, today],
  );

  const categoryProgress = useMemo(
    () =>
      CATEGORY_IDS.map((categoryId) => {
        const categoryHabits = habits.filter(
          (habit) => habit.categoryId === categoryId,
        );
        const completed = categoryHabits.filter((habit) =>
          habit.completedDates.includes(today),
        ).length;

        return {
          categoryId,
          completed,
          total: categoryHabits.length,
          percentage: categoryHabits.length
            ? Math.round((completed / categoryHabits.length) * 100)
            : 0,
        };
      }).filter((category) => category.total > 0),
    [habits, today],
  );

  const progress = habits.length
    ? Math.round((completedCount / habits.length) * 100)
    : 0;

  function addHabit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newHabit.trim();

    if (!name) {
      setHasError(true);
      return;
    }

    const habit: Habit = {
      id: crypto.randomUUID(),
      name,
      categoryId: selectedCategory,
      completedDates: [],
      createdAt: new Date().toISOString(),
    };

    setHabits((current) => [...current, habit]);
    setNewHabit("");
    setHasError(false);
  }

  function toggleHabit(id: string) {
    setHabits((current) =>
      current.map((habit) => {
        if (habit.id !== id) return habit;

        const isComplete = habit.completedDates.includes(today);
        return {
          ...habit,
          completedDates: isComplete
            ? habit.completedDates.filter((date) => date !== today)
            : [...habit.completedDates, today],
        };
      }),
    );
  }

  function deleteHabit(id: string) {
    setHabits((current) => current.filter((habit) => habit.id !== id));
  }

  const displayDate = new Intl.DateTimeFormat(
    language === "sr" ? "sr-Latn-RS" : "en-US",
    {
      weekday: "long",
      month: "long",
      day: "numeric",
    },
  ).format(new Date());

  return (
    <div className="mx-auto w-full max-w-3xl">
      <header className="mb-10 flex flex-col items-start justify-between gap-5 sm:flex-row sm:gap-6">
        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-sage-200 bg-card/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-sage-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-sage-500" aria-hidden="true" />
            {copy.dailyRhythm}
          </div>
          <h1 className="text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-5xl">
            {copy.title}
          </h1>
          <p suppressHydrationWarning className="mt-3 text-base text-muted sm:text-lg">
            {displayDate}
          </p>
        </div>
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <LanguageSwitcher
            language={language}
            label={copy.languageLabel}
            englishLabel={copy.englishLabel}
            serbianLabel={copy.serbianLabel}
            onLanguageChange={setLanguage}
          />
          <ThemeToggle label={copy.toggleTheme} />
        </div>
      </header>

      <section
        className="mb-8 rounded-3xl border border-border bg-card/72 p-5 shadow-[0_20px_60px_rgba(72,83,72,0.08)] backdrop-blur sm:p-7"
        aria-labelledby="progress-heading"
      >
        <div className="flex items-end justify-between gap-4">
          <div>
            <p id="progress-heading" className="text-sm font-medium text-muted">
              {copy.progressHeading}
            </p>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-ink">
              {habits.length === 0
                ? copy.freshStart
                : copy.progressSummary(completedCount, habits.length)}
            </p>
          </div>
          <span className="text-2xl font-semibold text-sage-700" aria-hidden="true">
            {progress}%
          </span>
        </div>
        <div
          className="mt-5 h-2.5 overflow-hidden rounded-full bg-sage-100"
          role="progressbar"
          aria-label={copy.progressLabel}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
        >
          <div
            className="h-full rounded-full bg-sage-500 transition-[width] duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </section>

      {categoryProgress.length > 0 && (
        <section
          className="mb-8 rounded-3xl border border-border bg-card/72 p-5 shadow-[0_16px_45px_rgba(72,83,72,0.07)] backdrop-blur sm:p-6"
          aria-labelledby="category-progress-heading"
        >
          <h2 id="category-progress-heading" className="text-sm font-semibold text-ink">
            {copy.categoryProgressHeading}
          </h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" role="list">
            {categoryProgress.map(({ categoryId, completed, total, percentage }) => {
              const Icon = CATEGORY_ICONS[categoryId];
              const categoryName = copy.categoryNames[categoryId];

              return (
                <div
                  key={categoryId}
                  role="listitem"
                  className="flex items-center gap-4 rounded-2xl border border-border bg-background/60 p-3"
                >
                  <div
                    className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full"
                    role="progressbar"
                    aria-label={copy.categoryProgressLabel(
                      categoryName,
                      completed,
                      total,
                    )}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={percentage}
                    style={{
                      background: `conic-gradient(var(--sage-500) ${percentage}%, var(--sage-100) ${percentage}% 100%)`,
                    }}
                  >
                    <span className="absolute inset-2 flex items-center justify-center rounded-full bg-card text-sm font-semibold text-ink">
                      {percentage}%
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${CATEGORY_STYLES[categoryId]}`}
                        aria-hidden="true"
                      >
                        <Icon size={14} strokeWidth={2} />
                      </span>
                      <span className="truncate text-sm font-medium text-ink">
                        {categoryName}
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-medium text-muted">
                      {completed}/{total}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <div className="mb-5">
        <h2 className="text-2xl font-semibold tracking-tight text-ink">
          {copy.categoriesHeading}
        </h2>
        <p className="mt-1 text-sm text-muted sm:text-base">
          {copy.categoriesDescription}
        </p>
      </div>

      {!isHydrated ? (
        <div className="rounded-3xl border border-border bg-card/72 py-16 text-center text-sm text-muted">
          {copy.loading}
        </div>
      ) : (
        <div className="space-y-5">
          <section className="rounded-3xl border border-border bg-card/72 p-5 shadow-[0_16px_45px_rgba(72,83,72,0.07)] backdrop-blur sm:p-6">
            <form onSubmit={addHabit} noValidate>
              <label htmlFor="habit-category" className="text-sm font-semibold text-ink">
                {copy.categoryLabel}
              </label>
              <select
                id="habit-category"
                value={selectedCategory}
                onChange={(event) => {
                  if (isCategoryId(event.target.value)) {
                    setSelectedCategory(event.target.value);
                  }
                }}
                className="mt-3 min-h-12 w-full rounded-xl border border-input bg-background px-4 text-base text-foreground outline-none transition focus:border-sage-500 focus:ring-4 focus:ring-sage-100"
              >
                <optgroup label={copy.mainCategories}>
                  {PRIMARY_CATEGORY_IDS.map((categoryId) => (
                    <option key={categoryId} value={categoryId}>
                      {copy.categoryNames[categoryId]}
                    </option>
                  ))}
                </optgroup>
                <optgroup label={copy.moreCategories}>
                  {SECONDARY_CATEGORY_IDS.map((categoryId) => (
                    <option key={categoryId} value={categoryId}>
                      {copy.categoryNames[categoryId]}
                    </option>
                  ))}
                </optgroup>
              </select>

              <label htmlFor="habit-name" className="mt-6 block text-sm font-semibold text-ink">
                {copy.addHabitLabel}
              </label>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <input
                  id="habit-name"
                  value={newHabit}
                  onChange={(event) => {
                    setNewHabit(event.target.value);
                    if (hasError) setHasError(false);
                  }}
                  maxLength={MAX_HABIT_LENGTH}
                  placeholder={copy.habitPlaceholder}
                  aria-describedby={hasError ? "habit-error" : undefined}
                  aria-invalid={hasError}
                  className="min-h-12 min-w-0 flex-1 rounded-xl border border-input bg-background px-4 text-base text-foreground outline-none transition placeholder:text-muted-foreground focus:border-sage-500 focus:ring-4 focus:ring-sage-100"
                />
                <Button
                  type="submit"
                  size="lg"
                  className="min-h-12 rounded-xl px-6 font-semibold shadow-sm"
                >
                  {copy.addHabit}
                </Button>
              </div>
              {hasError && (
                <p id="habit-error" role="alert" className="mt-2 text-sm font-medium text-rose-700">
                  {copy.validation}
                </p>
              )}
            </form>
          </section>

          <section
            className="rounded-3xl border border-border bg-card/72 p-5 shadow-[0_16px_45px_rgba(72,83,72,0.07)] backdrop-blur sm:p-6"
            aria-label={copy.categoriesHeading}
          >
            {habits.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-sage-200 bg-sage-50/40 px-4 py-8 text-center text-sm text-muted">
                {copy.emptyCategory}
              </p>
            ) : (
              <div className="space-y-2" aria-label={copy.habitsLabel(copy.categoriesHeading)}>
                {habits.map((habit) => {
                  const isComplete = habit.completedDates.includes(today);
                  const checkboxId = `habit-${habit.id}`;
                  const Icon = CATEGORY_ICONS[habit.categoryId];

                  return (
                    <div
                      key={habit.id}
                      className={`group flex items-center gap-1 rounded-2xl border px-3 py-1.5 transition ${
                        isComplete
                          ? "border-sage-200 bg-sage-50/80"
                          : "border-border bg-card hover:border-sage-300 hover:shadow-sm"
                      }`}
                    >
                      <label
                        htmlFor={checkboxId}
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-2"
                      >
                        <input
                          id={checkboxId}
                          type="checkbox"
                          checked={isComplete}
                          onChange={() => toggleHabit(habit.id)}
                          className="peer sr-only"
                        />
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-input bg-background text-xs text-transparent transition group-hover:border-sage-400 peer-checked:border-sage-600 peer-checked:bg-sage-600 peer-checked:text-background peer-focus-visible:ring-4 peer-focus-visible:ring-sage-200">
                          {"\u2713"}
                        </span>
                        <span
                          className={`min-w-0 flex-1 text-sm font-medium transition ${
                            isComplete
                              ? "text-muted line-through decoration-sage-400"
                              : "text-ink"
                          }`}
                        >
                          {habit.name}
                        </span>
                        <span className={`hidden items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium sm:inline-flex ${CATEGORY_STYLES[habit.categoryId]}`}>
                          <Icon size={12} strokeWidth={2} aria-hidden="true" />
                          {copy.categoryNames[habit.categoryId]}
                        </span>
                      </label>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => deleteHabit(habit.id)}
                        aria-label={copy.deleteHabit(habit.name)}
                        className="shrink-0 rounded-full text-base text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      >
                        <span aria-hidden="true">{"\u00d7"}</span>
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      <footer className="px-4 py-8 text-center text-xs leading-5 text-muted">
        {copy.footer}
      </footer>
    </div>
  );
}
