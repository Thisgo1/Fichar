import type { User } from '@prisma/client';
import { prisma } from '../../lib/prisma';

export interface CreateUserInput {
  name: string;
  email: string;
  passwordHash: string;
}

export async function createUser(input: CreateUserInput): Promise<User> {
  return prisma.user.create({ data: input });
}

export async function findUserByEmail(email: string): Promise<User | null> {
  return prisma.user.findUnique({ where: { email } });
}

export async function findUserById(id: string): Promise<User | null> {
  return prisma.user.findUnique({ where: { id } });
}

export async function updateUserProfile(id: string, data: { name: string }): Promise<User> {
  return prisma.user.update({ where: { id }, data });
}

export async function updateUserPassword(id: string, passwordHash: string): Promise<User> {
  return prisma.user.update({
    where: { id },
    data: {
      passwordHash,
      tokenVersion: { increment: 1 },
    },
  });
}

export async function incrementUserTokenVersion(id: string): Promise<User> {
  return prisma.user.update({
    where: { id },
    data: { tokenVersion: { increment: 1 } },
  });
}

export async function markEmailVerified(id: string): Promise<User> {
  return prisma.user.update({
    where: { id },
    data: { emailVerified: true },
  });
}

export async function deleteUserById(id: string): Promise<void> {
  await prisma.user.delete({ where: { id } });
}
