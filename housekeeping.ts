import { Router } from "express";
import { db, roomsTable } from "@workspace/db";
import { eq, inArray } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router = Router();

router.get("/rooms", requireAuth, async (req, res) => {
  try {
    const rooms = await db.select().from(roomsTable).orderBy(roomsTable.roomNumber);
    res.json({ rooms });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/rooms/:id/status", requireAuth, async (req, res) => {
  try {
    const { status } = req.body;
    const role = req.session.userRole;
    const allowed = ["Available", "Cleaning", "Maintenance"];
    if (role === "housekeeping") {
      if (!["Available", "Cleaning"].includes(status)) {
        res.status(403).json({ error: "Housekeeping can only set Available or Cleaning" });
        return;
      }
    } else if (!["admin", "receptionist"].includes(role || "")) {
      res.status(403).json({ error: "Not authorized" });
      return;
    }
    if (!allowed.includes(status)) {
      res.status(400).json({ error: "Invalid status. Allowed: Available, Cleaning, Maintenance" });
      return;
    }
    const [room] = await db.update(roomsTable).set({ status }).where(eq(roomsTable.id, parseInt(req.params.id))).returning();
    if (!room) { res.status(404).json({ error: "Room not found" }); return; }
    res.json({ room });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
