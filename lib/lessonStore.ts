"use client";

/**
 * How far the learner has got through the Learn lesson, saved in this browser
 * only (localStorage). No accounts: the app works for anyone who opens it.
 */
import { useSyncExternalStore } from "react";

export interface LessonProgress {
  slide: number; // furthest lesson slide reached (0-based)
  done: boolean;
}

const KEY = "midpoint.lesson.v1";
const INITIAL: LessonProgress = { slide: 0, done: false };
const listeners = new Set<() => void>();
let cache: LessonProgress | null = null;

function load(): LessonProgress {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw) as LessonProgress;
      if (typeof p?.slide === "number" && typeof p.done === "boolean") return p;
    }
  } catch {
    // Storage blocked: start from the beginning.
  }
  return INITIAL;
}

function getSnapshot(): LessonProgress {
  if (cache === null) cache = load();
  return cache;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function recordLessonSlide(slide: number, total: number) {
  const p = getSnapshot();
  const next = { slide: Math.max(p.slide, slide), done: p.done || slide >= total - 1 };
  if (next.slide === p.slide && next.done === p.done) return;
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Not persisted; still works for this visit.
  }
  listeners.forEach((fn) => fn());
}

export function useLessonProgress(): LessonProgress {
  return useSyncExternalStore(subscribe, getSnapshot, () => INITIAL);
}
