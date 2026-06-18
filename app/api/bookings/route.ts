import { NextRequest, NextResponse } from "next/server";
import {
  createBooking,
  findConflict,
  readAll,
  validateBooking,
} from "@/lib/storage";
import { BookingInput, ROOMS } from "@/types/booking";

export const dynamic = "force-dynamic";

export async function GET() {
  const bookings = await readAll();
  return NextResponse.json({ bookings });
}

export async function POST(req: NextRequest) {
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

  const conflict = await findConflict(input);
  if (conflict) {
    return NextResponse.json(
      {
        error: `เวลาที่เลือกชนกับการจองอื่น: ${ROOMS[conflict.room].name} - "${conflict.topic}" (${conflict.start_date} ${conflict.start_time} - ${conflict.end_date} ${conflict.end_time})`,
      },
      { status: 409 }
    );
  }

  const booking = await createBooking(input);
  return NextResponse.json({ booking }, { status: 201 });
}
