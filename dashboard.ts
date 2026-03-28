import { Router } from "express";
import { db, roomsTable, bookingsTable, guestsTable, paymentsTable } from "@workspace/db";
import { eq, count, sql, and, gte, lte } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";
 
const router = Router();

router.get("/stats", requireAuth, async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];
    const [rooms] = await db.select({
      total: count(),
      available: sql<number>`count(*) filter (where status = 'Available')`,
      occupied: sql<number>`count(*) filter (where status = 'Occupied')`,
      booked: sql<number>`count(*) filter (where status = 'Booked')`,
      maintenance: sql<number>`count(*) filter (where status = 'Maintenance')`,
      cleaning: sql<number>`count(*) filter (where status = 'Cleaning')`,
    }).from(roomsTable);
    const [guests] = await db.select({ total: count() }).from(guestsTable);
    const [todayCheckins] = await db.select({ total: count() }).from(bookingsTable).where(and(eq(bookingsTable.checkInDate, today), eq(bookingsTable.status, "CheckedIn")));
    const [todayCheckouts] = await db.select({ total: count() }).from(bookingsTable).where(and(eq(bookingsTable.checkOutDate, today), eq(bookingsTable.status, "CheckedOut")));
    const [todayConfirmed] = await db.select({ total: count() }).from(bookingsTable).where(and(eq(bookingsTable.checkInDate, today), eq(bookingsTable.status, "Confirmed")));
    const [revenue] = await db.select({ total: sql<string>`coalesce(sum(total_amount), 0)` }).from(paymentsTable).where(eq(paymentsTable.status, "Paid"));
    res.json({
      rooms,
      totalGuests: guests.total,
      todayCheckins: todayCheckins.total,
      todayCheckouts: todayCheckouts.total,
      todayArrivals: todayConfirmed.total,
      totalRevenue: revenue.total,
