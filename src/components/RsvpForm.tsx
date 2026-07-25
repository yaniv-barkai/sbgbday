"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { EDIT_TOKEN_STORAGE_KEY } from "@/lib/party";
import type { RsvpStatus } from "@/lib/rsvp-schema";

type Props = {
  initialToken?: string;
};

type FormState = {
  name: string;
  status: RsvpStatus;
  guestCount: number;
};

const SUCCESS_COPY: Record<RsvpStatus, string> = {
  coming: "Thanks! See you there.",
  maybe: "Got it — maybe see you!",
  declined: "Thanks for letting us know.",
};

type LoadedRsvp = {
  name: string;
  status: RsvpStatus;
  guestCount: number;
  editToken: string;
};

async function loadRsvpByToken(token: string): Promise<LoadedRsvp | null> {
  const res = await fetch(`/api/rsvp?token=${encodeURIComponent(token)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Failed to load");
  const data = await res.json();
  return {
    name: data.rsvp.name,
    status: data.rsvp.status,
    guestCount: data.rsvp.guestCount ?? 1,
    editToken: data.rsvp.editToken,
  };
}

export default function RsvpForm({ initialToken }: Props) {
  const [form, setForm] = useState<FormState>({
    name: "",
    status: "coming",
    guestCount: 1,
  });
  const [editToken, setEditToken] = useState<string | null>(
    initialToken ?? null,
  );
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successStatus, setSuccessStatus] = useState<RsvpStatus | null>(null);
  const [savedToken, setSavedToken] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const token =
      initialToken ?? localStorage.getItem(EDIT_TOKEN_STORAGE_KEY) ?? null;

    if (!token) {
      void Promise.resolve().then(() => {
        if (!cancelled) setLoading(false);
      });
      return () => {
        cancelled = true;
      };
    }

    loadRsvpByToken(token)
      .then((rsvp) => {
        if (cancelled) return;

        if (!rsvp) {
          localStorage.removeItem(EDIT_TOKEN_STORAGE_KEY);
          setEditToken(null);
          setError("That RSVP link wasn’t found. You can submit a new one.");
          setLoading(false);
          return;
        }

        setForm({
          name: rsvp.name,
          status: rsvp.status,
          guestCount: rsvp.guestCount,
        });
        setEditToken(rsvp.editToken);
        localStorage.setItem(EDIT_TOKEN_STORAGE_KEY, rsvp.editToken);
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setError("Couldn’t load your RSVP. Please try again.");
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [initialToken]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const payload = {
      name: form.name.trim(),
      status: form.status,
      guestCount: form.status === "coming" ? form.guestCount : null,
      ...(editToken ? { editToken } : {}),
    };

    try {
      const res = await fetch("/api/rsvp", {
        method: editToken ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Something went wrong");
        return;
      }

      const token = data.editToken as string;
      localStorage.setItem(EDIT_TOKEN_STORAGE_KEY, token);
      setEditToken(token);
      setSavedToken(token);
      setSuccessStatus(form.status);
    } catch {
      setError("Network error — please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-2xl border border-card-border bg-cream/90 p-6 shadow-sm shadow-rose/10 sm:p-8">
        <p className="text-center text-ink-muted">Loading your RSVP…</p>
      </div>
    );
  }

  if (successStatus && savedToken) {
    return (
      <div className="animate-fade-in rounded-2xl border border-card-border bg-cream/90 p-6 text-center shadow-sm shadow-rose/10 sm:p-8">
        <p className="font-script text-3xl text-magenta sm:text-4xl">
          {SUCCESS_COPY[successStatus]}
        </p>
        <p className="mt-3 text-sm text-ink-muted">
          You can update your answer anytime from this phone.
        </p>
        <Link
          href={`/edit/${savedToken}`}
          className="mt-6 inline-block text-sm font-medium text-rose-bright underline underline-offset-4 hover:text-magenta"
        >
          Change your RSVP
        </Link>
        <button
          type="button"
          onClick={() => {
            setSuccessStatus(null);
            setSavedToken(null);
          }}
          className="mt-4 block w-full text-sm text-ink-muted hover:text-foreground"
        >
          Edit again now
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="animate-fade-in rounded-2xl border border-card-border bg-cream/90 p-6 shadow-sm shadow-rose/10 sm:p-8"
    >
      <h2 className="font-display text-xl font-semibold text-foreground">
        {editToken ? "Update your RSVP" : "Will you be there?"}
      </h2>
      <p className="mt-1 text-sm text-ink-muted">Please confirm your arrival</p>

      <label className="mt-6 block">
        <span className="mb-2 block text-sm font-medium text-foreground">
          Your name
        </span>
        <input
          required
          maxLength={100}
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          className="w-full rounded-xl border border-card-border bg-blush/40 px-4 py-3 text-base text-foreground outline-none ring-rose placeholder:text-rose/60 focus:ring-2"
          placeholder="Full name"
          autoComplete="name"
        />
      </label>

      <fieldset className="mt-6">
        <legend className="mb-3 text-sm font-medium text-foreground">
          Your response
        </legend>
        <div className="flex flex-col gap-2">
          {(
            [
              { value: "coming", label: "Coming" },
              { value: "maybe", label: "Maybe" },
              { value: "declined", label: "Can’t make it" },
            ] as const
          ).map((option) => (
            <label
              key={option.value}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition ${
                form.status === option.value
                  ? "border-rose bg-blush"
                  : "border-card-border bg-cream hover:border-rose/50"
              }`}
            >
              <input
                type="radio"
                name="status"
                value={option.value}
                checked={form.status === option.value}
                onChange={() =>
                  setForm((f) => ({ ...f, status: option.value }))
                }
                className="size-4 accent-[var(--magenta)]"
              />
              <span className="text-foreground">{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {form.status === "coming" && (
        <label className="mt-6 block">
          <span className="mb-2 block text-sm font-medium text-foreground">
            Number of people
          </span>
          <select
            required
            value={form.guestCount}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                guestCount: Number(e.target.value) || 1,
              }))
            }
            className="w-full appearance-none rounded-xl border border-card-border bg-blush/40 bg-[length:1rem] bg-[right_1rem_center] bg-no-repeat px-4 py-3 text-base text-foreground outline-none ring-rose focus:ring-2"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%236b5560'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`,
            }}
          >
            {Array.from({ length: 6 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? "person" : "people"}
              </option>
            ))}
          </select>
          <span className="mt-1 block text-xs text-ink-muted">
            Total headcount including you
          </span>
        </label>
      )}

      {error && (
        <p className="mt-4 rounded-xl bg-blush px-4 py-3 text-sm text-magenta">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="mt-8 w-full rounded-xl bg-rose-bright px-4 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-magenta disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting
          ? "Sending…"
          : editToken
            ? "Update RSVP"
            : "Send RSVP"}
      </button>
    </form>
  );
}
