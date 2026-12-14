"use client";

import { useQuery } from "@tanstack/react-query";

import { api, type ServerHealth } from "@/lib/api";
import { queryKeys } from "@/lib/query/keys";

/**
 * Formats the backend version string. Strips a leading `v` before digits and
 * appends the short VCS commit hash for local `dev` builds.
 */
export function formatAppVersion(health?: Pick<ServerHealth, "version" | "build"> | null): string {
  if (!health) return "";
  const v = (health.version ?? "").replace(/^v(?=\d)/, "");
  const commit = health.build?.commit ?? "";
  return v === "dev" && commit ? `${v} (${commit.slice(0, 7)})` : v;
}

export function useServerHealth() {
  const query = useQuery({
    queryKey: queryKeys.health(),
    queryFn: ({ signal }: { signal?: AbortSignal }) => api.health(signal),
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
  });

  const data = query.data;
  const version = formatAppVersion(data);
  const latestVersion = data?.latest_version ?? "";
  const isolationDegradedReason = data?.isolation?.mode === "degraded" ? (data.isolation.reason ?? "") : null;

  return {
    ...query,
    version,
    latestVersion,
    isolationDegradedReason,
  };
}
