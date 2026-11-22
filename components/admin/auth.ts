"use client";

import { useSyncExternalStore } from "react";

const KEY = "insta-gym-admin";
const listeners = new Set<() => void>();
let memoryFlag = false;

function read(): boolean {
  try {
    return window.sessionStorage.getItem(KEY) === "1" || memoryFlag;
  } catch {
    return memoryFlag;
  }
}

function emit() {
  listeners.forEach((l) => l());
}

export function signIn() {
  memoryFlag = true;
  try {
    window.sessionStorage.setItem(KEY, "1");
  } catch {
    // storage blocked: keep the in-memory flag
  }
  emit();
}

export function signOut() {
  memoryFlag = false;
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    // ignore
  }
  emit();
}

export function useAdminSession(): boolean {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => false,
  );
}
