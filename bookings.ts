import { Router } from "express";
import { db, bookingsTable, roomsTable, guestsTable } from "@workspace/db";
import { eq, and, or, lte, gte, ne } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router = Router();

router.get("/availability", requireAuth, async (req, res) => {
  try {
    const { roomId, checkIn, checkOut } = req.query;
    if (!roomId || !checkIn || !checkOut) {
      res.status(400).json({ error: "roomId, checkIn, checkOut are required" });
      return;
    }
    const overlapping = await db.select().from(bookingsTable).where(
      and(
        eq(bookingsTable.roomId, parseInt(roomId as string)),
        or(
          eq(bookingsTable.status, "Confirmed"),
          eq(bookingsTable.status, "CheckedIn")
        ),
        lte(bookingsTable.checkInDate, checkOut as string),
        gte(bookingsTable.checkOutDate, checkIn as string)
      )
    );
    res.json({ available: overlapping.length === 0 });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/", requireAuth, async (req, res) => {
  try {
    const { status, guestId } = req.query;
    let query = db.select({
      booking: bookingsTable,
      guest: guestsTable,
      room: roomsTable
    }).from(bookingsTable)
      .leftJoin(guestsTable, eq(bookingsTable.guestId, guestsTable.id))
      .leftJoin(roomsTable, eq(bookingsTable.roomId, roomsTable.id))
      .$dynamic();
    const conds = [];
    if (status) conds.push(eq(bookingsTable.status, status as any));
    if (guestId) conds.push(eq(bookingsTable.guestId, parseInt(guestId as string)));
    if (conds.length > 0) query = query.where(and(...conds));
    const bookings = await query;
    res.json({ bookings });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", requireAuth, requireRole("admin", "receptionist"), async (req, res) => {
  try {
    const { guestId, roomId, checkInDate, checkOutDate, specialRequests } = req.body;
    if (!guestId || !roomId || !checkInDate || !checkOutDate) {
      res.status(400).json({ error: "guestId, roomId, checkInDate, checkOutDate are required" });
      return;
    }
    const [room] = await db.select().from(roomsTable).where(eq(roomsTable.id, parseInt(roomId)));
    if (!room) { res.status(404).json({ error: "Room not found" }); return; }
    if (room.status !== "Available") {
      res.status(409).json({ error: "Room is not available" }); return;
    }
    const overlapping = await db.select().from(bookingsTable).where(
      and(
        eq(bookingsTable.roomId, parseInt(roomId)),
        or(eq(bookingsTable.status, "Confirmed"), eq(bookingsTable.status, "CheckedIn")),
        lte(bookingsTable.checkInDate, checkOutDate),
        gte(bookingsTable.checkOutDate, checkInDate)
      )
    );
    if (overlapping.length > 0) {
      res.status(409).json({ error: "Room is already booked for these dates" }); return;
    }
    const nights = Math.max(1, Math.ceil((new Date(checkOutDate).getTime() - new Date(checkInDate).getTime()) / 86400000));
    const totalAmount = (parseFloat(room.pricePerNight) * nights).toFixed(2);
    const [booking] = await db.insert(bookingsTable).values({
      guestId: parseInt(guestId),
      roomId: parseInt(roomId),
      checkInDate,
      checkOutDate,
      totalAmount,
      status: "Confirmed",
      specialRequests,
      createdBy: req.session.userId,
    }).returning();
    await db.update(roomsTable).set({ status: "Booked" }).where(eq(roomsTable.id, parseInt(roomId)));
    res.status(201).json({ booking });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", requireAuth, async (req, res) => {
  try {
    const [result] = await db.select({ booking: bookingsTable, guest: guestsTable, room: roomsTable })
      .from(bookingsTable)
      .leftJoin(guestsTable, eq(bookingsTable.guestId, guestsTable.id))
      .leftJoin(roomsTable, eq(bookingsTable.roomId, roomsTable.id))
      .where(eq(bookingsTable.id, parseInt(req.params.id)));
    if (!result) { res.status(404).json({ error: "Booking not found" }); return; }
    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id/status", requireAuth, async (req, res) => {
  try {
    const { status, cancellationReason } = req.body;
    if (!status) { res.status(400).json({ error: "status is required" }); return; }
    const [existing] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, parseInt(req.params.id)));
    if (!existing) { res.status(404).json({ error: "Booking not found" }); return; }
    const [booking] = await db.update(bookingsTable)
      .set({ status, cancellationReason: cancellationReason || null })
      .where(eq(bookingsTable.id, parseInt(req.params.id)))
      .returning();
    const roomStatusMap: Record<string, any> = {
      Confirmed: "Booked",
      CheckedIn: "Occupied",
      CheckedOut: "Cleaning",
      Cancelled: "Available",
    };
    if (roomStatusMap[status]) {
      await db.update(roomsTable).set({ status: roomStatusMap[status] }).where(eq(roomsTable.id, existing.roomId));
    }
    res.json({ booking });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
