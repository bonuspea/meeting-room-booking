"use client";

import { useMemo, useState } from "react";
import { Booking, RoomId, ROOMS } from "@/types/booking";
import BookingCard from "./BookingCard";

interface Props {
  bookings: Booking[];
  onEdit: (b: Booking) => void;
  onDelete: (b: Booking) => void;
}

type Filter = "all" | RoomId;

export default function BookingList({ bookings, onEdit, onDelete }: Props) {
  const [filter, setFilter] = useState<Filter>("all");

  const filtered = useMemo(() => {
    const list =
      filter === "all" ? bookings : bookings.filter((b) => b.room === filter);
    return [...list].sort((a, b) => {
      const aTs = new Date(`${a.start_date}T${a.start_time}:00`).getTime();
      const bTs = new Date(`${b.start_date}T${b.start_time}:00`).getTime();
      return aTs - bTs;
    });
  }, [bookings, filter]);

  const FilterBtn = ({
    value,
    label,
  }: {
    value: Filter;
    label: string;
  }) => (
    <button
      onClick={() => setFilter(value)}
      className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
        filter === value
          ? "bg-primary-600 text-white shadow-sm"
          : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200"
      }`}
    >
      {label}
    </button>
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <h2 className="text-lg font-bold text-slate-800">
          รายการจอง ({filtered.length})
        </h2>
        <div className="flex gap-2 flex-wrap">
          <FilterBtn value="all" label="ทั้งหมด" />
          <FilterBtn value="A" label={ROOMS.A.name} />
          <FilterBtn value="B" label={ROOMS.B.name} />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-xl p-10 text-center text-slate-500">
          ยังไม่มีรายการจอง
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((b) => (
            <BookingCard
              key={b.id}
              booking={b}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
