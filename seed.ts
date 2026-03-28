import bcrypt from "bcrypt";
import { db, usersTable, roomsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const SALT_ROUNDS = 10;

async function seed() {
  console.log("🌱 Seeding database...");

  // Create default admin
  const [existingAdmin] = await db.select().from(usersTable).where(eq(usersTable.email, "admin@luxstay.com"));
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash("admin123", SALT_ROUNDS);
    await db.insert(usersTable).values({
      email: "admin@luxstay.com",
      passwordHash,
      firstName: "Admin",
      lastName: "User",
      role: "admin",
      isActive: true,
    });
    console.log("✅ Admin user created: admin@luxstay.com / admin123");
  } else {
    console.log("⏭️  Admin user already exists");
  }

  // Create receptionist
  const [existingRec] = await db.select().from(usersTable).where(eq(usersTable.email, "reception@luxstay.com"));
  if (!existingRec) {
    const passwordHash = await bcrypt.hash("reception123", SALT_ROUNDS);
    await db.insert(usersTable).values({
      email: "reception@luxstay.com",
      passwordHash,
      firstName: "Front",
      lastName: "Desk",
      role: "receptionist",
      isActive: true,
    });
    console.log("✅ Receptionist created: reception@luxstay.com / reception123");
  }

  // Create housekeeping
  const [existingHk] = await db.select().from(usersTable).where(eq(usersTable.email, "housekeeping@luxstay.com"));
  if (!existingHk) {
    const passwordHash = await bcrypt.hash("housekeeping123", SALT_ROUNDS);
    await db.insert(usersTable).values({
      email: "housekeeping@luxstay.com",
      passwordHash,
      firstName: "House",
      lastName: "Keeping",
      role: "housekeeping",
      isActive: true,
    });
    console.log("✅ Housekeeping created: housekeeping@luxstay.com / housekeeping123");
  }

  // Seed rooms
  const [existingRoom] = await db.select().from(roomsTable).where(eq(roomsTable.roomNumber, "101"));
  if (!existingRoom) {
    const rooms = [
      { roomNumber: "101", type: "Single" as const, pricePerNight: "2500.00", floor: 1, description: "Cozy single room with city view" },
      { roomNumber: "102", type: "Single" as const, pricePerNight: "2500.00", floor: 1, description: "Comfortable single room" },
      { roomNumber: "103", type: "Double" as const, pricePerNight: "4000.00", floor: 1, description: "Spacious double room" },
      { roomNumber: "201", type: "Double" as const, pricePerNight: "4500.00", floor: 2, description: "Premium double room with balcony" },
      { roomNumber: "202", type: "Deluxe" as const, pricePerNight: "7000.00", floor: 2, description: "Deluxe room with king bed" },
      { roomNumber: "203", type: "Deluxe" as const, pricePerNight: "7500.00", floor: 2, description: "Deluxe room with sea view" },
      { roomNumber: "301", type: "Suite" as const, pricePerNight: "12000.00", floor: 3, description: "Presidential suite with living room" },
      { roomNumber: "302", type: "Suite" as const, pricePerNight: "15000.00", floor: 3, description: "Luxury penthouse suite" },
      { roomNumber: "104", type: "Single" as const, pricePerNight: "2800.00", floor: 1, status: "Maintenance" as const, description: "Under maintenance" },
      { roomNumber: "204", type: "Double" as const, pricePerNight: "4200.00", floor: 2, status: "Cleaning" as const, description: "Being cleaned" },
    ];
    await db.insert(roomsTable).values(rooms);
    console.log(`✅ ${rooms.length} rooms created`);
  } else {
    console.log("⏭️  Rooms already exist");
  }

  console.log("🎉 Seeding complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
