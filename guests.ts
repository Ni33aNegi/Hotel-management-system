import { Router } from "express";
import { db, guestsTable, bookingsTable, roomsTable } from "@workspace/db";
import { eq, or, ilike, and, ne } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const { search } = req.query;
    let query = db.select().from(guestsTable).$dynamic();
    if (search) {
      const s = `%${search}%`;
      query = query.where(or(ilike(guestsTable.firstName, s), ilike(guestsTable.lastName, s), ilike(guestsTable.email, s), ilike(guestsTable.phone, s)));
    }
    const guests = await query;
    res.json({ guests });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", requireAuth, requireRole("admin", "receptionist"), async (req, res) => {
  try {
    const { firstName, lastName, email, phone, address, dateOfBirth, idProofType, idProofNumber } = req.body;
    if (!firstName || !lastName || !email || !phone) {
      res.status(400).json({ error: "firstName, lastName, email, phone are required" });
      return;
    }
    const [existing] = await db.select().from(guestsTable).where(eq(guestsTable.email, email));
    if (existing) { res.status(409).json({ error: "Guest with this email already exists" }); return; }
    const [guest] = await db.insert(guestsTable).values({ firstName, lastName, email, phone, address, dateOfBirth, idProofType, idProofNumber }).returning();
    res.status(201).json({ guest });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", requireAuth, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [guest] = await db.select().from(guestsTable).where(eq(guestsTable.id, id));
    if (!guest) { res.status(404).json({ error: "Guest not found" }); return; }
    const bookings = await db.select({ booking: bookingsTable, room: roomsTable }).from(bookingsTable).leftJoin(roomsTable, eq(bookingsTable.roomId, roomsTable.id)).where(eq(bookingsTable.guestId, id));
    res.json({ guest, stayHistory: bookings });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/:id", requireAuth, requireRole("admin", "receptionist"), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { firstName, lastName, email, phone, address, dateOfBirth, idProofType, idProofNumber } = req.body;
    if (email) {
      const [dup] = await db.select().from(guestsTable).where(and(eq(guestsTable.email, email), ne(guestsTable.id, id)));
      if (dup) { res.status(409).json({ error: "Email already in use" }); return; }
    }
    const [guest] = await db.update(guestsTable).set({ firstName, lastName, email, phone, address, dateOfBirth, idProofType, idProofNumber }).where(eq(guestsTable.id, id)).returning();
    if (!guest) { res.status(404).json({ error: "Guest not found" }); return; }
    res.json({ guest });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", requireAuth, requireRole("admin"), async (req, res) => {
  try {
    const [guest] = await db.delete(guestsTable).where(eq(guestsTable.id, parseInt(req.params.id))).returning();
    if (!guest) { res.status(404).json({ error: "Guest not found" }); return; }
    res.json({ message: "Guest deleted" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
