import { z } from "zod";

export const RSVP_STATUSES = ["coming", "maybe", "declined"] as const;
export type RsvpStatus = (typeof RSVP_STATUSES)[number];

export const rsvpInputSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Please enter your name")
      .max(100, "Name is too long"),
    status: z.enum(RSVP_STATUSES),
    guestCount: z.number().int().min(1).max(6).nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.status === "coming") {
      if (data.guestCount == null || data.guestCount < 1) {
        ctx.addIssue({
          code: "custom",
          path: ["guestCount"],
          message: "Enter how many people are coming (at least 1)",
        });
      }
    }
  });

export type RsvpInput = z.infer<typeof rsvpInputSchema>;

export const rsvpPatchSchema = rsvpInputSchema.and(
  z.object({
    editToken: z.string().uuid("Invalid edit link"),
  }),
);

export type RsvpPatchInput = z.infer<typeof rsvpPatchSchema>;

/** Admin dashboard updates by row id (no edit token). */
export const rsvpAdminPatchSchema = rsvpInputSchema.and(
  z.object({
    id: z.string().uuid("Invalid RSVP id"),
  }),
);

export const rsvpDeleteSchema = z.object({
  id: z.string().uuid("Invalid RSVP id"),
});

export type RsvpRow = {
  id: string;
  name: string;
  status: RsvpStatus;
  guest_count: number | null;
  edit_token: string;
  created_at: string;
  updated_at: string;
};

export function normalizeGuestCount(
  status: RsvpStatus,
  guestCount: number | null | undefined,
): number | null {
  if (status === "coming") {
    return guestCount ?? null;
  }
  return null;
}
