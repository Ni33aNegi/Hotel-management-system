import { Router } from "express";
import { db, roomsTable } from "@workspace/db";
import { eq, and, gte, lte, ne } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const { type, status, minPrice, maxPrice } = req.query;
    let query = db.select().from(roomsTable).$dynamic();
    const conditions = [];
    if (type) conditions.push(eq(roomsTable.type, type as any));
    if (status) conditions.push(eq(roomsTable.status, status as any));
    if (minPrice) conditions.push(gte(roomsTable.pricePerNight, minPrice as string));
    if (maxPrice) conditions.push(lte(roomsTable.pricePerNight, maxPrice as string));
    if (conditions.length > 0) query = query.where(and(...conditions));
    const rooms = await query;
    res.json({ rooms });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", requireAuth, requireRole("admin", "receptionist"), async (req, res) => {
  try {
    const { roomNumber, type, pricePerNight, status, floor, description } = req.body;
    if (!roomNumber || !type || !pricePerNight) {
      res.status(400).json({ error: "roomNumber, type, and pricePerNight are required" });
      return;
    }
    const [existing] = await db.select().from(roomsTable).where(eq(roomsTable.roomNumber, roomNumber));
    if (existing) {
      res.status(409).json({ error: "Room number already exists" });
      return;
    }
    const [room] = await db.insert(roomsTable).values({ roomNumber, type, pricePerNight, status, floor, description }).returning();
    res.status(201).json({ room });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", requireAuth, async (req, res) => {
  try {
    const [room] = await db.select().from(roomsTable).where(eq(roomsTable.id, parseInt(req.params.id)));
    if (!room) { res.status(404).json({ error: "Room not found" }); return; }
    res.json({ room });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.put("/:id", requireAuth, requireRole("admin", "receptionist"), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { roomNumber, type, pricePerNight, status, floor, description } = req.body;
    if (roomNumber) {
      const [dup] = await db.select().from(roomsTable).where(and(eq(roomsTable.roomNumber, roomNumber), ne(roomsTable.id, id)));
      if (dup) { res.status(409).json({ error: "Room number already in use" }); return; }
    }
    const [room] = await db.update(roomsTable).set({ roomNumber, type, pricePerNight, status, floor, description }).where(eq(roomsTable.id, id)).returning();
    if (!room) { res.status(404).json({ error: "Room not found" }); return; }
    res.json({ room });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", requireAuth, requireRole("admin"), async (req, res) => {
  try {
    const [room] = await db.delete(roomsTable).where(eq(roomsTable.id, parseInt(req.params.id))).returning();
    if (!room) { res.status(404).json({ error: "Room not found" }); return; }
    res.json({ message: "Room deleted" });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id/status", requireAuth, async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) { res.status(400).json({ error: "status is required" }); return; }
    const [room] = await db.update(roomsTable).set({ status }).where(eq(roomsTable.id, parseInt(req.params.id))).returning();
    if (!room) { res.status(404).json({ error: "Room not found" }); return; }
    res.json({ room });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
