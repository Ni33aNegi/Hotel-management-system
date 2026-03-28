import { pgTable, serial, integer, date, numeric, timestamp, text, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { guestsTable } from "./guests";
import { roomsTable } from "./rooms";
import { usersTable } from "./users";

export const bookingStatusEnum = pgEnum("booking_status", ["Confirmed", "Cancelled", "CheckedIn", "CheckedOut"]);

export const bookingsTable = pgTable("bookings", {
  id: serial("id").primaryKey(),
  guestId: integer("guest_id").notNull().references(() => guestsTable.id),
  roomId: integer("room_id").notNull().references(() => roomsTable.id),
  checkInDate: date("check_in_date").notNull(),
  checkOutDate: date("check_out_date").notNull(),
  status: bookingStatusEnum("status").notNull().default("Confirmed"),
  totalAmount: numeric("total_amount", { precision: 10, scale: 2 }).notNull(),
  specialRequests: text("special_requests"),
  cancellationReason: text("cancellation_reason"),
  createdBy: integer("created_by").references(() => usersTable.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertBookingSchema = createInsertSchema(bookingsTable).omit({ id: true, createdAt: true });
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookingsTable.$inferSelect;
