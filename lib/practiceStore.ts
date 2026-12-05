"use client";

/**
 * Practice progress lives only in this browser (localStorage): no accounts,
 * no personal data leaves the device. Exposed as an external store so every
 * screen (Practice, Progress) reads the same state.
 */
import { useSyncExternalStore } from "react";
import { initialState, sanitize, type PracticeState } from "./practice";

const KEY = "midpoint.practice.v1";
const SERVER_SNAPSHOT: PracticeState = initialState();
const listeners = new Set<() => void>();
let cache: PracticeState | null = null;

function load(): PracticeState {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PracticeState;
      if (parsed?.v === 1 && Array.isArray(parsed.attempts) && Array.isArray(parsed.reviews)) return sanitize(parsed);
    }
  } catch {
    // Private mode or blocked storage: start fresh, in memory only.
  }
  return initialState();
}

function getSnapshot(): PracticeState {
  if (cache === null) cache = load();
  return cache;
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = load();
      fn();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

export function setPractice(next: PracticeState) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Not saved; progress still works for this visit.
  }
  listeners.forEach((fn) => fn());
}

export function resetPractice() {
  setPractice(initialState());
}

export function usePractice(): PracticeState {
  return useSyncExternalStore(subscribe, getSnapshot, () => SERVER_SNAPSHOT);
}
