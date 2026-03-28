import { Router } from "express";
import { db, paymentsTable, bookingsTable, roomsTable, guestsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router = Router();

const GST_RATE = 0.18;
const SERVICE_RATE = 0.05;

router.get("/booking/:bookingId", requireAuth, async (req, res) => {
  try {
    const bookingId = parseInt(req.params.bookingId);
    const payments = await db.select().from(paymentsTable).where(eq(paymentsTable.bookingId, bookingId));
    res.json({ payments });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", requireAuth, requireRole("admin", "receptionist"), async (req, res) => {
  try {
    const { bookingId, paymentMode, notes } = req.body;
    if (!bookingId || !paymentMode) {
      res.status(400).json({ error: "bookingId and paymentMode are required" });
      return;
    }
    const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, parseInt(bookingId)));
    if (!booking) { res.status(404).json({ error: "Booking not found" }); return; }
    const base = parseFloat(booking.totalAmount);
    const tax = parseFloat((base * GST_RATE).toFixed(2));
    const service = parseFloat((base * SERVICE_RATE).toFixed(2));
    const total = parseFloat((base + tax + service).toFixed(2));
    const [payment] = await db.insert(paymentsTable).values({
      bookingId: parseInt(bookingId),
      baseAmount: base.toFixed(2),
      taxAmount: tax.toFixed(2),
      serviceCharge: service.toFixed(2),
      totalAmount: total.toFixed(2),
      paymentMode,
      status: "Paid",
      notes,
      paidAt: new Date(),
    }).returning();
    res.status(201).json({ payment });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/invoice/:paymentId", requireAuth, async (req, res) => {
  try {
    const paymentId = parseInt(req.params.paymentId);
    const [payment] = await db.select().from(paymentsTable).where(eq(paymentsTable.id, paymentId));
    if (!payment) { res.status(404).json({ error: "Payment not found" }); return; }
    const [result] = await db.select({ booking: bookingsTable, guest: guestsTable, room: roomsTable })
      .from(bookingsTable)
      .leftJoin(guestsTable, eq(bookingsTable.guestId, guestsTable.id))
      .leftJoin(roomsTable, eq(bookingsTable.roomId, roomsTable.id))
      .where(eq(bookingsTable.id, payment.bookingId));
    res.json({ payment, booking: result?.booking, guest: result?.guest, room: result?.room });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
