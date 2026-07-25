import { NextRequest, NextResponse } from "next/server";
import {
  normalizeGuestCount,
  rsvpInputSchema,
  rsvpPatchSchema,
  type RsvpRow,
} from "@/lib/rsvp-schema";
import { getSupabaseAdmin } from "@/lib/supabase-server";

function publicRsvp(row: RsvpRow) {
  return {
    id: row.id,
    name: row.name,
    status: row.status,
    guestCount: row.guest_count,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function GET(request: NextRequest) {
  try {
    const token = request.nextUrl.searchParams.get("token");
    const supabase = getSupabaseAdmin();

    if (token) {
      const { data, error } = await supabase
        .from("rsvps")
        .select("*")
        .eq("edit_token", token)
        .maybeSingle();

      if (error) {
        console.error(error);
        return NextResponse.json(
          { error: "Could not load RSVP" },
          { status: 500 },
        );
      }

      if (!data) {
        return NextResponse.json({ error: "RSVP not found" }, { status: 404 });
      }

      const row = data as RsvpRow;
      return NextResponse.json({
        rsvp: {
          ...publicRsvp(row),
          editToken: row.edit_token,
        },
      });
    }

    const { data, error } = await supabase
      .from("rsvps")
      .select(
        "id, name, status, guest_count, created_at, updated_at",
      )
      .order("updated_at", { ascending: false });

    if (error) {
      console.error(error);
      return NextResponse.json(
        { error: "Could not load RSVPs" },
        { status: 500 },
      );
    }

    const rsvps = (data ?? []).map((row) => ({
      id: row.id as string,
      name: row.name as string,
      status: row.status as RsvpRow["status"],
      guestCount: row.guest_count as number | null,
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
    }));

    return NextResponse.json({ rsvps });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Server configuration error" },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = rsvpInputSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid RSVP",
          issues: parsed.error.issues,
        },
        { status: 400 },
      );
    }

    const { name, status, guestCount } = parsed.data;
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from("rsvps")
      .insert({
        name,
        status,
        guest_count: normalizeGuestCount(status, guestCount),
      })
      .select("*")
      .single();

    if (error || !data) {
      console.error(error);
      return NextResponse.json(
        { error: "Could not save RSVP" },
        { status: 500 },
      );
    }

    const row = data as RsvpRow;
    return NextResponse.json(
      {
        rsvp: publicRsvp(row),
        editToken: row.edit_token,
      },
      { status: 201 },
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Server configuration error" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = rsvpPatchSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid RSVP",
          issues: parsed.error.issues,
        },
        { status: 400 },
      );
    }

    const { name, status, guestCount, editToken } = parsed.data;
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from("rsvps")
      .update({
        name,
        status,
        guest_count: normalizeGuestCount(status, guestCount),
        updated_at: new Date().toISOString(),
      })
      .eq("edit_token", editToken)
      .select("*")
      .maybeSingle();

    if (error) {
      console.error(error);
      return NextResponse.json(
        { error: "Could not update RSVP" },
        { status: 500 },
      );
    }

    if (!data) {
      return NextResponse.json({ error: "RSVP not found" }, { status: 404 });
    }

    const row = data as RsvpRow;
    return NextResponse.json({
      rsvp: publicRsvp(row),
      editToken: row.edit_token,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Server configuration error" },
      { status: 500 },
    );
  }
}
