// src/controllers/student.controller.ts
import { Request, Response } from "express";
import prisma from "../prisma";
import { AuthRequest } from "../middlewares/auth.middleware";

// Ambil data lengkap user (profile + semester + courses)
export const getData = async (req: AuthRequest, res: Response) => {
  const userId = req.user.id;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { semesters: { include: { courses: true } } },
  });
  if (!user) return res.status(404).json({ error: "User not found" });
  const { password, ...rest } = user as any;
  res.json(rest);
};

// Upsert (hapus semua semester lama, masukkan baru)
export const putData = async (req: AuthRequest, res: Response) => {
  const userId = req.user.id;
  const data = req.body; // diharapkan sesuai dengan schema
  // hapus semester lama
  await prisma.course.deleteMany({
    where: { semester: { userId } },
  });
  await prisma.semester.deleteMany({
    where: { userId },
  });

  // buat semester & course baru
  if (Array.isArray(data.semesters)) {
    for (const s of data.semesters) {
      const sem = await prisma.semester.create({
        data: { name: s.name, userId },
      });
      for (const c of s.courses || []) {
        await prisma.course.create({
          data: {
            name: c.name,
            credits: c.credits,
            score: c.score ?? null,
            semesterId: sem.id,
          },
        });
      }
    }
  }

  const updated = await prisma.user.findUnique({
    where: { id: userId },
    include: { semesters: { include: { courses: true } } },
  });
  res.json(updated);
};

export const updatePassword = async (req: AuthRequest, res: Response) => {
  const userId = req.user.id;
  const { oldPassword, newPassword } = req.body;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return res.status(404).json({ error: "User not found" });
  const bcrypt = await import("bcrypt");
  const match = await bcrypt.compare(oldPassword, user.password);
  if (!match) return res.status(400).json({ error: "Old password incorrect" });
  const hashed = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: { id: userId },
    data: { password: hashed },
  });
  res.json({ success: true });
};
