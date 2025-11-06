// src/controllers/auth.controller.ts
import { Request, Response } from "express";
import { registerSchema, loginSchema } from "../validators/auth.validator";
import * as userService from "../services/user.service";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../prisma";

const JWT_SECRET = process.env.JWT_SECRET || "secret";

export const register = async (req: Request, res: Response) => {
  try {
    const parsed = registerSchema.parse(req.body);
    const existsEmail = await userService.findByEmail(parsed.email);
    const existsNim = await prisma.user.findUnique({ where: { nim: parsed.nim } });
    if (existsEmail || existsNim) return res.status(409).json({ error: "Email atau NIM sudah terdaftar" });

    const user = await userService.createUser(parsed);
    // log registration event
    await prisma.registrationEvent.create({
      data: { name: user.name, nim: user.nim, email: user.email }
    });

    const { password, ...rest } = user;
    res.status(201).json(rest);
  } catch (err: any) {
    if (err?.issues) return res.status(400).json({ error: err.issues });
    res.status(500).json({ error: err.message });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const parsed = loginSchema.parse(req.body);
    const user = await userService.findByEmail(parsed.email);
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    const match = await bcrypt.compare(parsed.password, user.password);
    if (!match) return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: "7d" });

    // log login event if not admin
    if (user.role !== "admin") {
      await prisma.loginEvent.create({ data: { name: user.name, email: user.email } });
    }

    const { password, ...rest } = user;
    res.json({ token, user: rest });
  } catch (err: any) {
    if (err?.issues) return res.status(400).json({ error: err.issues });
    res.status(500).json({ error: err.message });
  }
};

export const me = async (req: Request, res: Response) => {
  // @ts-ignore
  const userId = (req as any).user?.id;
  const user = await userService.findById(userId);
  if (!user) return res.status(404).json({ error: "User not found" });
  const { password, ...rest } = user as any;
  res.json(rest);
};
