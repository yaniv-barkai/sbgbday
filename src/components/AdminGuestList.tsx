"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { RsvpStatus } from "@/lib/rsvp-schema";

type AdminRsvp = {
  id: string;
  name: string;
  status: RsvpStatus;
  guestCount: number | null;
  createdAt: string;
  updatedAt: string;
};

type SortKey = "name" | "status" | "guestCount" | "updatedAt";

const STATUS_LABEL: Record<RsvpStatus, string> = {
  coming: "Coming",
  maybe: "Maybe",
  declined: "Declined",
};

const STATUS_ORDER: Record<RsvpStatus, number> = {
  coming: 0,
  maybe: 1,
  declined: 2,
};

async function fetchRsvps(): Promise<AdminRsvp[]> {
  const res = await fetch("/api/rsvp");
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error ?? "Could not load guests");
  }
  return data.rsvps ?? [];
}

export default function AdminGuestList() {
  const [rsvps, setRsvps] = useState<AdminRsvp[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<SortKey>("updatedAt");
  const [sortAsc, setSortAsc] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetchRsvps()
      .then((rows) => {
        if (cancelled) return;
        setRsvps(rows);
        setError(null);
      })
      .catch((err: Error) => {
        if (cancelled) return;
        setError(err.message || "Network error — please try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const refresh = useCallback(() => {
    setLoading(true);
    setReloadKey((k) => k + 1);
  }, []);

  const summary = useMemo(() => {
    const coming = rsvps.filter((r) => r.status === "coming");
    return {
      coming: coming.length,
      maybe: rsvps.filter((r) => r.status === "maybe").length,
      declined: rsvps.filter((r) => r.status === "declined").length,
      totalGuests: coming.reduce((sum, r) => sum + (r.guestCount ?? 0), 0),
    };
  }, [rsvps]);

  const sorted = useMemo(() => {
    const copy = [...rsvps];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "name") {
        cmp = a.name.localeCompare(b.name);
      } else if (sortKey === "status") {
        cmp = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
      } else if (sortKey === "guestCount") {
        cmp = (a.guestCount ?? -1) - (b.guestCount ?? -1);
      } else {
        cmp =
          new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime();
      }
      return sortAsc ? cmp : -cmp;
    });
    return copy;
  }, [rsvps, sortKey, sortAsc]);

  function toggleSort(key: SortKey) {
    if (sortKey === key) {
      setSortAsc((v) => !v);
    } else {
      setSortKey(key);
      setSortAsc(key === "name" || key === "status");
    }
  }

  function formatDate(iso: string) {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-semibold text-foreground sm:text-3xl">
          Guest list
        </h1>
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="rounded-xl border border-card-border bg-cream px-4 py-2 text-sm font-medium text-rose-bright hover:bg-blush disabled:opacity-50"
        >
          {loading ? "Loading…" : "Refresh"}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Coming", value: summary.coming },
          { label: "Maybe", value: summary.maybe },
          { label: "Declined", value: summary.declined },
          { label: "Total guests", value: summary.totalGuests },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-card-border bg-cream/90 p-4 text-center shadow-sm shadow-rose/10"
          >
            <p className="text-2xl font-semibold text-magenta">{stat.value}</p>
            <p className="mt-1 text-xs font-medium uppercase tracking-wide text-ink-muted">
              {stat.label}
            </p>
          </div>
        ))}
      </div>

      {error && (
        <p className="rounded-xl bg-blush px-4 py-3 text-sm text-magenta">
          {error}
        </p>
      )}

      {!loading && !error && rsvps.length === 0 && (
        <p className="rounded-2xl border border-dashed border-card-border bg-cream/60 p-8 text-center text-ink-muted">
          No RSVPs yet.
        </p>
      )}

      {rsvps.length > 0 && (
        <div className="overflow-x-auto rounded-2xl border border-card-border bg-cream/90 shadow-sm shadow-rose/10">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead className="border-b border-card-border bg-blush/80 text-ink-muted">
              <tr>
                {(
                  [
                    ["name", "Name"],
                    ["status", "Status"],
                    ["guestCount", "Guests"],
                    ["updatedAt", "Updated"],
                  ] as const
                ).map(([key, label]) => (
                  <th key={key} className="px-4 py-3 font-medium">
                    <button
                      type="button"
                      onClick={() => toggleSort(key)}
                      className="hover:text-foreground"
                    >
                      {label}
                      {sortKey === key ? (sortAsc ? " ↑" : " ↓") : ""}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((rsvp) => (
                <tr
                  key={rsvp.id}
                  className="border-b border-blush last:border-0"
                >
                  <td className="px-4 py-3 font-medium text-foreground">
                    {rsvp.name}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-lg px-2.5 py-1 text-xs font-medium ${
                        rsvp.status === "coming"
                          ? "bg-blush text-magenta"
                          : rsvp.status === "maybe"
                            ? "bg-amber-50 text-amber-800"
                            : "bg-stone-100 text-stone-600"
                      }`}
                    >
                      {STATUS_LABEL[rsvp.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-foreground">
                    {rsvp.status === "coming" ? rsvp.guestCount : "—"}
                  </td>
                  <td className="px-4 py-3 text-ink-muted">
                    {formatDate(rsvp.updatedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
