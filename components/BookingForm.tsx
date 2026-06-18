"use client";

import { useEffect, useState } from "react";
import { Booking, BookingInput, ROOMS, RoomId } from "@/types/booking";

interface Props {
  initial?: Booking | null;
  onSubmit: (input: BookingInput) => Promise<{ error?: string } | void>;
  onCancel?: () => void;
  submitLabel?: string;
}

const empty: BookingInput = {
  room: "A",
  topic: "",
  start_date: "",
  end_date: "",
  start_time: "",
  end_time: "",
  attendees: 1,
  booker_name: "",
};

export default function BookingForm({
  initial,
  onSubmit,
  onCancel,
  submitLabel = "บันทึกการจอง",
}: Props) {
  const [form, setForm] = useState<BookingInput>(empty);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (initial) {
      const { id: _id, created_at: _c, ...rest } = initial;
      setForm(rest);
    } else {
      setForm(empty);
    }
  }, [initial]);

  const capacity = ROOMS[form.room].capacity;

  const update = <K extends keyof BookingInput>(key: K, val: BookingInput[K]) =>
    setForm((f) => ({ ...f, [key]: val }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await onSubmit(form);
      if (res && "error" in res && res.error) {
        setError(res.error);
      } else if (!initial) {
        setForm(empty);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-xl shadow-md p-5 sm:p-6 space-y-4 border border-slate-200"
    >
      <h2 className="text-lg font-bold text-slate-800">
        {initial ? "แก้ไขการจอง" : "จองห้องประชุมใหม่"}
      </h2>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            ห้องประชุม
          </label>
          <select
            value={form.room}
            onChange={(e) => update("room", e.target.value as RoomId)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
          >
            {Object.values(ROOMS).map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} (รองรับ {r.capacity} คน)
              </option>
            ))}
          </select>
          <p className="text-xs text-slate-500 mt-1">
            Capacity: <span className="font-semibold">{capacity} คน</span>
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            จำนวนผู้เข้าประชุม
          </label>
          <input
            type="number"
            min={1}
            max={capacity}
            value={form.attendees}
            onChange={(e) =>
              update("attendees", parseInt(e.target.value || "0", 10))
            }
            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          หัวข้อการประชุม
        </label>
        <input
          type="text"
          value={form.topic}
          onChange={(e) => update("topic", e.target.value)}
          placeholder="เช่น Sprint Planning"
          className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
          required
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            วันที่เริ่มต้น
          </label>
          <input
            type="date"
            value={form.start_date}
            onChange={(e) => update("start_date", e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            วันที่สิ้นสุด
          </label>
          <input
            type="date"
            value={form.end_date}
            onChange={(e) => update("end_date", e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            เวลาเริ่มต้น
          </label>
          <input
            type="time"
            value={form.start_time}
            onChange={(e) => update("start_time", e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            เวลาสิ้นสุด
          </label>
          <input
            type="time"
            value={form.end_time}
            onChange={(e) => update("end_time", e.target.value)}
            className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1">
          ชื่อผู้จอง
        </label>
        <input
          type="text"
          value={form.booker_name}
          onChange={(e) => update("booker_name", e.target.value)}
          placeholder="เช่น สมชาย ใจดี"
          className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
          required
        />
      </div>

      <div className="flex gap-2 pt-2">
        <button
          type="submit"
          disabled={submitting}
          className="bg-primary-600 hover:bg-primary-700 active:bg-primary-800 disabled:bg-primary-300 text-white font-medium px-5 py-2.5 rounded-lg transition-colors shadow-sm"
        >
          {submitting ? "กำลังบันทึก..." : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium px-5 py-2.5 rounded-lg transition-colors"
          >
            ยกเลิก
          </button>
        )}
      </div>
    </form>
  );
}
