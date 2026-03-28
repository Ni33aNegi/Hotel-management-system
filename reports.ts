import { Router } from "express";
import { db, bookingsTable, roomsTable, guestsTable, paymentsTable } from "@workspace/db";
import { eq, and, sql, gte, lte } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router = Router();

function toCSV(rows: any[]): string {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]).join(",");
  const lines = rows.map(r => Object.values(r).map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(","));
  return [headers, ...lines].join("\n");
}

function respond(res: any, data: any[], format: string, filename: string) {
  if (format === "csv") {
    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}.csv"`);
    res.send(toCSV(data));
  } else {
    res.json({ data });
  }
}

router.get("/daily-bookings", requireAuth, async (req, res) => {
  try {
    const { date = new Date().toISOString().split("T")[0], format = "json" } = req.query;
    const bookings = await db.select({ bookingId: bookingsTable.id, guestFirstName: guestsTable.firstName, guestLastName: guestsTable.lastName, roomNumber: roomsTable.roomNumber, checkIn: bookingsTable.checkInDate, checkOut: bookingsTable.checkOutDate, status: bookingsTable.status, total: bookingsTable.totalAmount })
      .from(bookingsTable)
      .leftJoin(guestsTable, eq(bookingsTable.guestId, guestsTable.id))
      .leftJoin(roomsTable, eq(bookingsTable.roomId, roomsTable.id))
      .where(sql`DATE(${bookingsTable.createdAt}) = ${date}`);
    respond(res, bookings, format as string, `daily-bookings-${date}`);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/room-availability", requireAuth, async (req, res) => {
  try {
    const { format = "json" } = req.query;
    const rooms = await db.select({ roomNumber: roomsTable.roomNumber, type: roomsTable.type, status: roomsTable.status, pricePerNight: roomsTable.pricePerNight, floor: roomsTable.floor }).from(roomsTable).orderBy(roomsTable.status, roomsTable.roomNumber);
    respond(res, rooms, format as string, "room-availability");
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/guest-details", requireAuth, requireRole("admin", "receptionist"), async (req, res) => {
  try {
    const { format = "json" } = req.query;
    const guests = await db.select({ id: guestsTable.id, firstName: guestsTable.firstName, lastName: guestsTable.lastName, email: guestsTable.email, phone: guestsTable.phone, idProofType: guestsTable.idProofType, registeredAt: guestsTable.createdAt }).from(guestsTable);
    respond(res, guests, format as string, "guest-details");
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/billing", requireAuth, async (req, res) => {
  try {
    const { startDate, endDate, format = "json" } = req.query;
    let query = db.select({ paymentId: paymentsTable.id, bookingId: paymentsTable.bookingId, guestFirstName: guestsTable.firstName, guestLastName: guestsTable.lastName, roomNumber: roomsTable.roomNumber, baseAmount: paymentsTable.baseAmount, taxAmount: paymentsTable.taxAmount, serviceCharge: paymentsTable.serviceCharge, totalAmount: paymentsTable.totalAmount, paymentMode: paymentsTable.paymentMode, status: paymentsTable.status, paidAt: paymentsTable.paidAt })
      .from(paymentsTable)
      .leftJoin(bookingsTable, eq(paymentsTable.bookingId, bookingsTable.id))
      .leftJoin(guestsTable, eq(bookingsTable.guestId, guestsTable.id))
      .leftJoin(roomsTable, eq(bookingsTable.roomId, roomsTable.id))
      .$dynamic();
    if (startDate) query = query.where(gte(paymentsTable.createdAt, new Date(startDate as string)));
    if (endDate) query = query.where(lte(paymentsTable.createdAt, new Date(endDate as string)));
    const payments = await query;
    respond(res, payments, format as string, "billing-report");
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/cancellations", requireAuth, async (req, res) => {
  try {
    const { format = "json" } = req.query;
    const cancellations = await db.select({ bookingId: bookingsTable.id, guestFirstName: guestsTable.firstName, guestLastName: guestsTable.lastName, roomNumber: roomsTable.roomNumber, checkIn: bookingsTable.checkInDate, checkOut: bookingsTable.checkOutDate, reason: bookingsTable.cancellationReason, cancelledAt: bookingsTable.createdAt })
      .from(bookingsTable)
      .leftJoin(guestsTable, eq(bookingsTable.guestId, guestsTable.id))
      .leftJoin(roomsTable, eq(bookingsTable.roomId, roomsTable.id))
      .where(eq(bookingsTable.status, "Cancelled"));
    respond(res, cancellations, format as string, "cancellation-report");
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/monthly-revenue", requireAuth, async (req, res) => {
  try {
    const { month, year, format = "json" } = req.query;
    const m = month ? parseInt(month as string) : new Date().getMonth() + 1;
    const y = year ? parseInt(year as string) : new Date().getFullYear();
    const result = await db.execute(sql`
      SELECT DATE(paid_at) as date, SUM(base_amount) as base, SUM(tax_amount) as tax, SUM(service_charge) as service, SUM(total_amount) as total, COUNT(*) as transactions
      FROM payments WHERE status = 'Paid' AND EXTRACT(MONTH FROM paid_at) = ${m} AND EXTRACT(YEAR FROM paid_at) = ${y}
      GROUP BY DATE(paid_at) ORDER BY date ASC
    `);
    const [summary] = await db.execute(sql`
      SELECT SUM(total_amount) as total_revenue, COUNT(*) as total_transactions
      FROM payments WHERE status = 'Paid' AND EXTRACT(MONTH FROM paid_at) = ${m} AND EXTRACT(YEAR FROM paid_at) = ${y}
    `);
    if (format === "csv") {
      respond(res, result.rows as any[], "csv", `monthly-revenue-${y}-${m}`);
    } else {
      res.json({ data: result.rows, summary: summary?.rows?.[0] ?? summary });
    }
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/checkin-checkout", requireAuth, async (req, res) => {
  try {
    const { date = new Date().toISOString().split("T")[0], format = "json" } = req.query;
    const checkins = await db.select({ type: sql<string>`'Check-In'`, bookingId: bookingsTable.id, guestFirstName: guestsTable.firstName, guestLastName: guestsTable.lastName, roomNumber: roomsTable.roomNumber, date: bookingsTable.checkInDate, status: bookingsTable.status })
      .from(bookingsTable).leftJoin(guestsTable, eq(bookingsTable.guestId, guestsTable.id)).leftJoin(roomsTable, eq(bookingsTable.roomId, roomsTable.id))
      .where(eq(bookingsTable.checkInDate, date as string));
    const checkouts = await db.select({ type: sql<string>`'Check-Out'`, bookingId: bookingsTable.id, guestFirstName: guestsTable.firstName, guestLastName: guestsTable.lastName, roomNumber: roomsTable.roomNumber, date: bookingsTable.checkOutDate, status: bookingsTable.status })
      .from(bookingsTable).leftJoin(guestsTable, eq(bookingsTable.guestId, guestsTable.id)).leftJoin(roomsTable, eq(bookingsTable.roomId, roomsTable.id))
      .where(eq(bookingsTable.checkOutDate, date as string));
    const all = [...checkins, ...checkouts];
    respond(res, all, format as string, `checkin-checkout-${date}`);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
