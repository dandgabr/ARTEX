const TOKEN_KEY = "artex_token";
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60; // 7 days (seconds)

export interface CurrentUser {
  id: string;
  name: string;
  username: string;
  email: string;
  avatar: string;
  role: string;
}

export const FALLBACK_USER: CurrentUser = {
  id: "1",
  name: "ARTEX",
  username: "artex",
  email: "",
  avatar: "",
  role: "operator",
};

const authListeners = new Set<() => void>();

function notifyAuthChange(): void {
  for (const listener of authListeners) {
    listener();
  }
}

export function subscribeAuth(callback: () => void): () => void {
  authListeners.add(callback);
  if (typeof window === "undefined" || typeof window.addEventListener !== "function") {
    return () => {
      authListeners.delete(callback);
    };
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === TOKEN_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    authListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function decodeBase64UrlUtf8(segment: string): string {
  const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
  const padLen = (4 - (normalized.length % 4)) % 4;
  const binary = atob(normalized + "=".repeat(padLen));
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder("utf-8").decode(bytes);
}

// clearTokenCookie expires the route-guard cookie with the same attributes
// setToken uses, so every path that ends a session leaves no cookie behind.
function clearTokenCookie(): void {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${TOKEN_KEY}=; path=/; max-age=0; SameSite=Lax${secure}`;
}

// clearSession ends the session after the API answered 401: it drops the
// stored token and the route-guard cookie and sends the browser to /login.
export function clearSession(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  clearTokenCookie();
  notifyAuthChange();
  window.location.href = "/login";
}

let cachedToken: string | null | undefined;
let cachedUser: CurrentUser = FALLBACK_USER;

export const auth = {
  getToken(): string | null {
    if (typeof window === "undefined") return null;
    // Mock demo: no real login; return a fake token so the route guard allows going straight into the main UI.
    return localStorage.getItem(TOKEN_KEY) ?? (process.env.NEXT_PUBLIC_MOCK === "1" ? "mock-demo" : null);
  },

  setToken(token: string): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(TOKEN_KEY, token);
    // Also write a cookie for the Next.js route guard (src/proxy.ts), which only
    // checks that it is present. It holds a marker, not the token: the API takes
    // the session from the Authorization header only, and a cookie the browser
    // sends on its own must not carry a credential.
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${TOKEN_KEY}=1; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
    notifyAuthChange();
  },

  clearToken(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem(TOKEN_KEY);
    clearTokenCookie();
    notifyAuthChange();
  },

  // Parse the current user from the JWT payload's sub field; display only, no signature verification.
  getCurrentUser(): CurrentUser | null {
    const token = this.getToken();
    if (!token) return null;
    try {
      const parts = token.split(".");
      if (parts.length !== 3) return null;
      const payload = JSON.parse(decodeBase64UrlUtf8(parts[1]));
      const username: string = payload.sub ?? "ARTEX";
      return { id: "1", name: username, username, email: "", avatar: "", role: "operator" };
    } catch {
      return null;
    }
  },

  // Stable snapshot for React's useSyncExternalStore.
  getCurrentUserSnapshot(): CurrentUser {
    const token = this.getToken();
    if (token === cachedToken) return cachedUser;
    cachedToken = token;
    cachedUser = this.getCurrentUser() ?? FALLBACK_USER;
    return cachedUser;
  },
};
