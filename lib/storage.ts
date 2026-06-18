import { promises as fs } from "fs";
import path from "path";
import { Booking, BookingInput, ROOMS } from "@/types/booking";

const KV_KEY = "bookings";
const DATA_FILE = path.join(process.cwd(), "data", "bookings.json");

function useKV(): boolean {
  return !!(
    process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN
  );
}

async function kvRead(): Promise<Booking[]> {
  const { kv } = await import("@vercel/kv");
  const data = await kv.get<Booking[]>(KV_KEY);
  return Array.isArray(data) ? data : [];
}

async function kvWrite(items: Booking[]): Promise<void> {
  const { kv } = await import("@vercel/kv");
  await kv.set(KV_KEY, items);
}

async function ensureFile(): Promise<void> {
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, "[]", "utf-8");
  }
}

async function fileRead(): Promise<Booking[]> {
  await ensureFile();
  const raw = await fs.readFile(DATA_FILE, "utf-8");
  try {
    const data = JSON.parse(raw);
    return Array.isArray(data) ? (data as Booking[]) : [];
  } catch {
    return [];
  }
}

async function fileWrite(items: Booking[]): Promise<void> {
  await ensureFile();
  await fs.writeFile(DATA_FILE, JSON.stringify(items, null, 2), "utf-8");
}

export async function readAll(): Promise<Booking[]> {
  return useKV() ? kvRead() : fileRead();
}

async function writeAll(items: Booking[]): Promise<void> {
  return useKV() ? kvWrite(items) : fileWrite(items);
}

function toMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
}

function startDateTime(b: BookingInput | Booking): Date {
  return new Date(`${b.start_date}T${b.start_time}:00`);
}

function endDateTime(b: BookingInput | Booking): Date {
  return new Date(`${b.end_date}T${b.end_time}:00`);
}

export function validateBooking(input: BookingInput): string | null {
  if (!input.room || !(input.room in ROOMS)) return "กรุณาเลือกห้องประชุม";
  if (!input.topic.trim()) return "กรุณากรอกหัวข้อการประชุม";
  if (!input.booker_name.trim()) return "กรุณากรอกชื่อผู้จอง";
  if (!input.start_date || !input.end_date) return "กรุณาเลือกวันที่ให้ครบ";
  if (!input.start_time || !input.end_time) return "กรุณาเลือกเวลาให้ครบ";

  const capacity = ROOMS[input.room].capacity;
  if (input.attendees < 1) return "จำนวนผู้เข้าประชุมต้องมากกว่า 0";
  if (input.attendees > capacity)
    return `จำนวนคนเกิน capacity ของ${ROOMS[input.room].name} (สูงสุด ${capacity} คน)`;

  const start = startDateTime(input);
  const end = endDateTime(input);
  if (isNaN(start.getTime()) || isNaN(end.getTime()))
    return "รูปแบบวันที่หรือเวลาไม่ถูกต้อง";

  if (input.start_date === input.end_date) {
    if (toMinutes(input.end_time) <= toMinutes(input.start_time))
      return "เวลาสิ้นสุดต้องอยู่หลังเวลาเริ่มต้น";
  } else if (end.getTime() <= start.getTime()) {
    return "วันที่/เวลาสิ้นสุดต้องอยู่หลังวันที่/เวลาเริ่มต้น";
  }

  return null;
}

export async function findConflict(
  input: BookingInput,
  excludeId?: string
): Promise<Booking | null> {
  const all = await readAll();
  const start = startDateTime(input).getTime();
  const end = endDateTime(input).getTime();

  for (const b of all) {
    if (b.id === excludeId) continue;
    if (b.room !== input.room) continue;
    const bStart = startDateTime(b).getTime();
    const bEnd = endDateTime(b).getTime();
    if (start < bEnd && end > bStart) {
      return b;
    }
  }
  return null;
}

function genId(): string {
  return (
    Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  );
}

export async function createBooking(input: BookingInput): Promise<Booking> {
  const all = await readAll();
  const booking: Booking = {
    ...input,
    id: genId(),
    created_at: new Date().toISOString(),
  };
  all.push(booking);
  await writeAll(all);
  return booking;
}

export async function updateBooking(
  id: string,
  input: BookingInput
): Promise<Booking | null> {
  const all = await readAll();
  const idx = all.findIndex((b) => b.id === id);
  if (idx < 0) return null;
  const updated: Booking = {
    ...all[idx],
    ...input,
  };
  all[idx] = updated;
  await writeAll(all);
  return updated;
}

export async function deleteBooking(id: string): Promise<boolean> {
  const all = await readAll();
  const next = all.filter((b) => b.id !== id);
  if (next.length === all.length) return false;
  await writeAll(next);
  return true;
}
