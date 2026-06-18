"use client";

import { useCallback, useEffect, useState } from "react";
import BookingForm from "@/components/BookingForm";
import BookingList from "@/components/BookingList";
import { Booking, BookingInput } from "@/types/booking";

export default function Home() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [editing, setEditing] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    const res = await fetch("/api/bookings", { cache: "no-store" });
    const data = await res.json();
    setBookings(data.bookings || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  async function handleCreate(
    input: BookingInput
  ): Promise<{ error?: string } | void> {
    const res = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = await res.json();
    if (!res.ok) return { error: data.error || "บันทึกไม่สำเร็จ" };
    await fetchAll();
  }

  async function handleUpdate(
    input: BookingInput
  ): Promise<{ error?: string } | void> {
    if (!editing) return;
    const res = await fetch(`/api/bookings/${editing.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = await res.json();
    if (!res.ok) return { error: data.error || "แก้ไขไม่สำเร็จ" };
    setEditing(null);
    await fetchAll();
  }

  async function handleDelete(b: Booking) {
    const ok = window.confirm(
      `ยืนยันการลบการจอง "${b.topic}" หรือไม่?`
    );
    if (!ok) return;
    const res = await fetch(`/api/bookings/${b.id}`, { method: "DELETE" });
    if (res.ok) await fetchAll();
  }

  return (
    <div className="space-y-6">
      {editing ? (
        <div>
          <BookingForm
            initial={editing}
            onSubmit={handleUpdate}
            onCancel={() => setEditing(null)}
            submitLabel="บันทึกการแก้ไข"
          />
        </div>
      ) : (
        <BookingForm onSubmit={handleCreate} />
      )}

      {loading ? (
        <div className="text-center text-slate-500 py-10">กำลังโหลด...</div>
      ) : (
        <BookingList
          bookings={bookings}
          onEdit={(b) => {
            setEditing(b);
            if (typeof window !== "undefined")
              window.scrollTo({ top: 0, behavior: "smooth" });
          }}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
