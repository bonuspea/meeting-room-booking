export type RoomId = "A" | "B";

export interface Room {
  id: RoomId;
  name: string;
  capacity: number;
}

export const ROOMS: Record<RoomId, Room> = {
  A: { id: "A", name: "ห้อง A", capacity: 10 },
  B: { id: "B", name: "ห้อง B", capacity: 5 },
};

export interface Booking {
  id: string;
  room: RoomId;
  topic: string;
  start_date: string;
  end_date: string;
  start_time: string;
  end_time: string;
  attendees: number;
  booker_name: string;
  created_at: string;
}

export type BookingInput = Omit<Booking, "id" | "created_at">;

export type BookingStatus = "upcoming" | "ongoing" | "finished";
