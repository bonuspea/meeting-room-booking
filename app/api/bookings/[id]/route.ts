import { NextRequest, NextResponse } from "next/server";
import {
  deleteBooking,
  findConflict,
  updateBooking,
  validateBooking,
} from "@/lib/storage";
import { BookingInput, ROOMS } from "@/types/booking";

export const dynamic = "force-dynamic";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const body = (await req.json()) as Partial<BookingInput>;
  const input: BookingInput = {
    room: body.room as BookingInput["room"],
    topic: (body.topic ?? "").toString().trim(),
    start_date: (body.start_date ?? "").toString(),
    end_date: (body.end_date ?? "").toString(),
    start_time: (body.start_time ?? "").toString(),
    end_time: (body.end_time ?? "").toString(),
    attendees: Number(body.attendees ?? 0),
    booker_name: (body.booker_name ?? "").toString().trim(),
  };

  const err = validateBooking(input);
  if (err) return NextResponse.json({ error: err }, { status: 400 });

  const conflict = await findConflict(input, params.id);
  if (conflict) {
    return NextResponse.json(
      {
        error: `เวลาที่เลือกชนกับการจองอื่น: ${ROOMS[conflict.room].name} - "${conflict.topic}" (${conflict.start_date} ${conflict.start_time} - ${conflict.end_date} ${conflict.end_time})`,
      },
      { status: 409 }
    );
  }

  const updated = await updateBooking(params.id, input);
  if (!updated)
    return NextResponse.json({ error: "ไม่พบรายการจอง" }, { status: 404 });
  return NextResponse.json({ booking: updated });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const ok = await deleteBooking(params.id);
  if (!ok)
    return NextResponse.json({ error: "ไม่พบรายการจอง" }, { status: 404 });
  return NextResponse.json({ ok: true });
}
