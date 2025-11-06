// prisma/seed.ts
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  const hashed = await bcrypt.hash("admin", 10);

  // buat admin jika belum ada
  const existing = await prisma.user.findUnique({
    where: { email: "admin@unsri.ac.id" },
  });
  if (!existing) {
    await prisma.user.create({
      data: {
        name: "Admin UNSRI",
        nim: "000000",
        email: "admin@unsri.ac.id",
        password: hashed,
        major: "Admin",
        classYear: "0000",
        role: "admin",
      },
    });
    console.log("Admin created");
  }

  // AppSettings default (sesuaikan)
  const defaultSettings = {
    id: "singleton",
    targetSks: 144,
    gradeScale: [
      { minScore: 85, details: [{ letter: "A", point: 4, color: "#00ff00" }] },
      { minScore: 70, details: [{ letter: "B", point: 3, color: "#ffff00" }] },
    ],
  };

  await prisma.appSettings.upsert({
    where: { id: "singleton" },
    update: {
      targetSks: defaultSettings.targetSks,
      gradeScale: defaultSettings.gradeScale as any,
    },
    create: {
      id: "singleton",
      targetSks: defaultSettings.targetSks,
      gradeScale: defaultSettings.gradeScale as any,
    },
  });

  console.log("Settings seeded");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
