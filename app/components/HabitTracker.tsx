"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";

export interface Habit {
  id: string;
  name: string;
  completedDates: string[];
  createdAt: string;
}

const STORAGE_KEY = "steady-habits:v1";
const MAX_HABIT_LENGTH = 60;

function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isHabit(value: unknown): value is Habit {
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
    return Array.isArray(parsed) && parsed.every(isHabit) ? parsed : [];
  } catch {
    return [];
  }
}

export default function HabitTracker() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [newHabit, setNewHabit] = useState("");
  const [error, setError] = useState("");
  const [isHydrated, setIsHydrated] = useState(false);
  const today = getLocalDateKey();

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setHabits(readSavedHabits());
      setIsHydrated(true);
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
  }, [habits, isHydrated]);

  const completedCount = useMemo(
    () => habits.filter((habit) => habit.completedDates.includes(today)).length,
    [habits, today],
  );

  const progress = habits.length
    ? Math.round((completedCount / habits.length) * 100)
    : 0;

  function addHabit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = newHabit.trim();

    if (!name) {
      setError("Give your habit a short name first.");
      return;
    }

    const habit: Habit = {
      id: crypto.randomUUID(),
      name,
      completedDates: [],
      createdAt: new Date().toISOString(),
    };

    setHabits((current) => [...current, habit]);
    setNewHabit("");
    setError("");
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

  const displayDate = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());

  return (
    <div className="mx-auto w-full max-w-3xl">
      <header className="mb-10 flex items-start justify-between gap-6">
        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-sage-200 bg-white/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-sage-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-sage-500" aria-hidden="true" />
            Daily rhythm
          </div>
          <h1 className="text-4xl font-semibold tracking-[-0.04em] text-ink sm:text-5xl">
            Steady habits
          </h1>
          <p className="mt-3 text-base text-muted sm:text-lg">{displayDate}</p>
        </div>
        <div className="hidden rounded-2xl border border-white/80 bg-white/55 p-3 shadow-sm backdrop-blur sm:block">
          <span className="block h-10 w-10 rounded-xl bg-[linear-gradient(145deg,#d9e7dc,#f8efe1)]" aria-hidden="true" />
        </div>
      </header>

      <section
        className="mb-6 rounded-3xl border border-white/80 bg-white/72 p-5 shadow-[0_20px_60px_rgba(72,83,72,0.08)] backdrop-blur sm:p-7"
        aria-labelledby="progress-heading"
      >
        <div className="flex items-end justify-between gap-4">
          <div>
            <p id="progress-heading" className="text-sm font-medium text-muted">
              Today&apos;s progress
            </p>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-ink">
              {habits.length === 0
                ? "A fresh start"
                : `${completedCount} of ${habits.length} complete`}
            </p>
          </div>
          <span className="text-2xl font-semibold text-sage-700" aria-hidden="true">
            {progress}%
          </span>
        </div>
        <div
          className="mt-5 h-2.5 overflow-hidden rounded-full bg-sage-100"
          role="progressbar"
          aria-label="Habits completed today"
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

      <section className="rounded-3xl border border-white/80 bg-white/72 p-5 shadow-[0_20px_60px_rgba(72,83,72,0.08)] backdrop-blur sm:p-7">
        <form onSubmit={addHabit} noValidate>
          <label htmlFor="habit-name" className="text-sm font-semibold text-ink">
            Add a new habit
          </label>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
              id="habit-name"
              value={newHabit}
              onChange={(event) => {
                setNewHabit(event.target.value);
                if (error) setError("");
              }}
              maxLength={MAX_HABIT_LENGTH}
              placeholder="e.g. Walk for 20 minutes"
              aria-describedby={error ? "habit-error" : "habit-hint"}
              aria-invalid={Boolean(error)}
              className="min-h-12 flex-1 rounded-xl border border-sage-200 bg-white px-4 text-base text-ink outline-none transition placeholder:text-stone-400 focus:border-sage-500 focus:ring-4 focus:ring-sage-100"
            />
            <button
              type="submit"
              className="min-h-12 rounded-xl bg-ink px-6 font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-sage-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sage-200 active:translate-y-0"
            >
              Add habit
            </button>
          </div>
          {error ? (
            <p id="habit-error" role="alert" className="mt-2 text-sm font-medium text-rose-700">
              {error}
            </p>
          ) : (
            <p id="habit-hint" className="mt-2 text-sm text-muted">
              Keep it small enough to repeat every day.
            </p>
          )}
        </form>

        <div className="my-6 h-px bg-sage-100" />

        {!isHydrated ? (
          <p className="py-8 text-center text-sm text-muted" aria-live="polite">
            Loading your habits…
          </p>
        ) : habits.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-sage-200 bg-sage-50/60 px-6 py-10 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-white text-xl shadow-sm" aria-hidden="true">
              ·
            </div>
            <h2 className="font-semibold text-ink">Your list is ready when you are</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
              Add one gentle habit above. You can check it off today and it will still be here when you return.
            </p>
          </div>
        ) : (
          <div aria-label="Today&apos;s habits" className="space-y-3">
            {habits.map((habit) => {
              const isComplete = habit.completedDates.includes(today);
              const checkboxId = `habit-${habit.id}`;
              return (
                <div
                  key={habit.id}
                  className={`group flex items-center gap-2 rounded-2xl border px-4 py-2 transition sm:px-5 ${
                    isComplete
                      ? "border-sage-200 bg-sage-50/80"
                      : "border-stone-200 bg-white hover:border-sage-300 hover:shadow-sm"
                  }`}
                >
                  <label
                    htmlFor={checkboxId}
                    className="flex min-w-0 flex-1 cursor-pointer items-center gap-4 py-2"
                  >
                    <input
                      id={checkboxId}
                      type="checkbox"
                      checked={isComplete}
                      onChange={() => toggleHabit(habit.id)}
                      className="peer sr-only"
                    />
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-stone-300 bg-white text-sm text-transparent transition group-hover:border-sage-400 peer-checked:border-sage-600 peer-checked:bg-sage-600 peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-sage-200">
                      ✓
                    </span>
                    <span
                      className={`min-w-0 flex-1 text-base font-medium transition ${
                        isComplete ? "text-muted line-through decoration-sage-400" : "text-ink"
                      }`}
                    >
                      {habit.name}
                    </span>
                    <span className="text-xs font-medium text-muted">
                      {isComplete ? "Done" : "Today"}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => deleteHabit(habit.id)}
                    aria-label={`Delete ${habit.name}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg text-stone-400 transition hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-100"
                  >
                    <span aria-hidden="true">×</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <footer className="px-4 py-7 text-center text-xs leading-5 text-muted">
        Saved privately in this browser · No account needed
      </footer>
    </div>
  );
}
