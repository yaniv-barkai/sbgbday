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
  coming: "You’re on the list.",
  maybe: "Got it — maybe see you after dark.",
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

const fieldClass =
  "w-full rounded-none border border-card-border bg-cream/70 px-4 py-3 font-typewriter text-base text-foreground outline-none ring-orange placeholder:text-ink-muted/60 focus:ring-2";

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
      <div className="border border-card-border bg-cream/50 p-6 sm:p-8">
        <p className="font-typewriter text-center text-sm uppercase tracking-widest text-ink-muted">
          Loading your RSVP…
        </p>
      </div>
    );
  }

  if (successStatus && savedToken) {
    return (
      <div className="animate-fade-in border border-card-border bg-cream/50 p-6 text-center sm:p-8">
        <p className="font-script text-4xl text-orange">
          {SUCCESS_COPY[successStatus]}
        </p>
        <p className="font-typewriter mt-4 text-xs uppercase tracking-widest text-ink-muted">
          You can update your answer anytime from this phone.
        </p>
        <Link
          href={`/edit/${savedToken}`}
          className="font-typewriter mt-6 inline-block text-xs uppercase tracking-widest text-orange underline underline-offset-4 hover:text-orange-deep"
        >
          Change your RSVP
        </Link>
        <button
          type="button"
          onClick={() => {
            setSuccessStatus(null);
            setSavedToken(null);
          }}
          className="font-typewriter mt-4 block w-full text-xs uppercase tracking-widest text-ink-muted hover:text-foreground"
        >
          Edit again now
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="animate-fade-in border border-card-border bg-cream/50 p-6 sm:p-8"
    >
      <h2 className="font-typewriter text-sm font-medium uppercase tracking-[0.18em] text-foreground">
        {editToken ? "Update your RSVP" : "Confirm arrival"}
      </h2>
      <p className="font-script mt-1 text-2xl text-orange">See you after dark?</p>

      <label className="mt-6 block">
        <span className="font-typewriter mb-2 block text-xs font-medium uppercase tracking-widest text-orange">
          Your name
        </span>
        <input
          required
          maxLength={100}
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          className={fieldClass}
          placeholder="Full name"
          autoComplete="name"
        />
      </label>

      <fieldset className="mt-6">
        <legend className="font-typewriter mb-3 text-xs font-medium uppercase tracking-widest text-orange">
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
              className={`flex cursor-pointer items-center gap-3 border px-4 py-3 transition ${
                form.status === option.value
                  ? "border-orange bg-paper"
                  : "border-card-border bg-cream/70 hover:border-orange/50"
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
                className="size-4 accent-[var(--orange)]"
              />
              <span className="font-typewriter text-sm uppercase tracking-wide text-foreground">
                {option.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {form.status === "coming" && (
        <label className="mt-6 block">
          <span className="font-typewriter mb-2 block text-xs font-medium uppercase tracking-widest text-orange">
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
            className={`${fieldClass} appearance-none bg-[length:1rem] bg-[right_1rem_center] bg-no-repeat`}
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23111111'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")`,
            }}
          >
            {Array.from({ length: 6 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? "person" : "people"}
              </option>
            ))}
          </select>
          <span className="font-typewriter mt-1 block text-[11px] uppercase tracking-widest text-ink-muted">
            Total headcount including you
          </span>
        </label>
      )}

      {error && (
        <p className="font-typewriter mt-4 border border-orange bg-paper px-4 py-3 text-xs uppercase tracking-widest text-orange-deep">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="font-typewriter mt-8 w-full bg-orange px-4 py-3.5 text-sm font-semibold uppercase tracking-[0.18em] text-cream transition hover:bg-orange-deep disabled:cursor-not-allowed disabled:opacity-60"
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
