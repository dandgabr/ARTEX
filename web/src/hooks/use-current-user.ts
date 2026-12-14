"use client";

import { useSyncExternalStore } from "react";

import { auth, type CurrentUser, FALLBACK_USER, subscribeAuth } from "@/lib/auth";

const getClientSnapshot = () => auth.getCurrentUserSnapshot();
const getServerSnapshot = () => FALLBACK_USER;

export function useCurrentUser(): CurrentUser {
  return useSyncExternalStore(subscribeAuth, getClientSnapshot, getServerSnapshot);
}
