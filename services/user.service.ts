// src/services/user.service.ts
import prisma from "../prisma";
import bcrypt from "bcrypt";

export const createUser = async (data: any) => {
  const hashed = await bcrypt.hash(data.password, 10);
  const user = await prisma.user.create({
    data: { ...data, password: hashed }
  });
  return user;
};

export const findByEmail = async (email: string) => {
  return prisma.user.findUnique({ where: { email } });
};

export const findById = async (id: string) => {
  return prisma.user.findUnique({ where: { id }, include: { semesters: { include: { courses: true } } } });
};
// src/services/user.service.ts
import prisma from "../prisma";
import bcrypt from "bcrypt";

export const createUser = async (data: any) => {
  const hashed = await bcrypt.hash(data.password, 10);
  const user = await prisma.user.create({
    data: { ...data, password: hashed }
  });
  return user;
};

export const findByEmail = async (email: string) => {
  return prisma.user.findUnique({ where: { email } });
};

export const findById = async (id: string) => {
  return prisma.user.findUnique({ where: { id }, include: { semesters: { include: { courses: true } } } });
};
