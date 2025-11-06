// src/controllers/admin.controller.ts
import { Request, Response } from "express";
import prisma from "../prisma";
import bcrypt from "bcrypt";

export const getUsers = async (req: Request, res: Response) => {
  const users = await prisma.user.findMany({
    where: { role: "student" as any },
    include: { semesters: true }
  });
  res.json(users);
};

export const createUserByAdmin = async (req: Request, res: Response) => {
  const { name, nim, email, password, major, classYear } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { name, nim, email, password: hashed, major, classYear }
  });
  res.status(201).json(user);
};

export const updateUserByAdmin = async (req: Request, res: Response) => {
  const userId = req.params.userId;
  const data = req.body;
  const updated = await prisma.user.update({
    where: { id: userId },
    data: { ...data, lastAdminEdit: new Date() }
  });
  res.json(updated);
};

export const deleteUserByAdmin = async (req: Request, res: Response) => {
  const userId = req.params.userId;
  await prisma.user.delete({ where: { id: userId } });
  res.status(204).send();
};

export const resetPasswordByAdmin = async (req: Request, res: Response) => {
  const userId = req.params.userId;
  const defaultPass = "password123";
  const hashed = await bcrypt.hash(defaultPass, 10);
  await prisma.user.update({ where: { id: userId }, data: { password: hashed } });
  res.json({ success: true, defaultPassword: defaultPass });
};

export const getSettings = async (req: Request, res: Response) => {
  const settings = await prisma.appSettings.findUnique({ where: { id: "singleton" } });
  res.json(settings);
};

export const updateSettings = async (req: Request, res: Response) => {
  const body = req.body;
  const settings = await prisma.appSettings.upsert({
    where: { id: "singleton" },
    update: { ...body },
    create: { id: "singleton", ...body }
  });
  res.json(settings);
};

export const getLoginEvents = async (req: Request, res: Response) => {
  const events = await prisma.loginEvent.findMany({ orderBy: { timestamp: "desc" } });
  res.json(events);
};

export const getRegistrationEvents = async (req: Request, res: Response) => {
  const events = await prisma.registrationEvent.findMany({ orderBy: { timestamp: "desc" } });
  res.json(events);
};
