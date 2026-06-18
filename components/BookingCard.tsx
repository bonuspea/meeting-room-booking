"use client";

import { Booking, BookingStatus, ROOMS } from "@/types/booking";

interface Props {
  booking: Booking;
  onEdit: (b: Booking) => void;
  onDelete: (b: Booking) => void;
}

function getStatus(b: Booking, now: Date = new Date()): BookingStatus {
  const start = new Date(`${b.start_date}T${b.start_time}:00`).getTime();
  const end = new Date(`${b.end_date}T${b.end_time}:00`).getTime();
  const n = now.getTime();
  if (n < start) return "upcoming";
  if (n > end) return "finished";
  return "ongoing";
}

const STATUS_STYLE: Record<
  BookingStatus,
  { label: string; cls: string }
> = {
  upcoming: {
    label: "กำลังจะมาถึง",
    cls: "bg-blue-100 text-blue-700 border border-blue-200",
  },
  ongoing: {
    label: "กำลังประชุม",
    cls: "bg-green-100 text-green-700 border border-green-200",
  },
  finished: {
    label: "เสร็จสิ้น",
    cls: "bg-slate-100 text-slate-600 border border-slate-200",
  },
};

export default function BookingCard({ booking, onEdit, onDelete }: Props) {
  const status = getStatus(booking);
  const s = STATUS_STYLE[status];
  const room = ROOMS[booking.room];

  const sameDay = booking.start_date === booking.end_date;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="inline-flex items-center text-xs font-semibold bg-primary-100 text-primary-700 px-2 py-1 rounded">
              {room.name}
            </span>
            <span
              className={`inline-flex items-center text-xs font-semibold px-2 py-1 rounded ${s.cls}`}
            >
              {s.label}
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-slate-800 break-words">
            {booking.topic}
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-sm text-slate-600 mb-4">
        <div className="flex items-start gap-2">
          <span className="text-slate-400">📅</span>
          <span>
            {sameDay
              ? booking.start_date
              : `${booking.start_date} → ${booking.end_date}`}
          </span>
        </div>
        <div className="flex items-start gap-2">
          <span className="text-slate-400">⏰</span>
          <span>
            {booking.start_time} - {booking.end_time}
          </span>
        </div>
        <div className="flex items-start gap-2">
          <span className="text-slate-400">👥</span>
          <span>
            {booking.attendees} / {room.capacity} คน
          </span>
        </div>
        <div className="flex items-start gap-2">
          <span className="text-slate-400">👤</span>
          <span className="truncate">{booking.booker_name}</span>
        </div>
      </div>

      <div className="flex gap-2 pt-3 border-t border-slate-100">
        <button
          onClick={() => onEdit(booking)}
          className="flex-1 sm:flex-none bg-primary-50 hover:bg-primary-100 text-primary-700 text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          ✏️ แก้ไข
        </button>
        <button
          onClick={() => onDelete(booking)}
          className="flex-1 sm:flex-none bg-red-50 hover:bg-red-100 text-red-700 text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          🗑️ ลบ
        </button>
      </div>
    </div>
  );
}
