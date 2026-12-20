import type { User } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { AppError } from '../../errors/app-error';
import {
  createUser,
  findUserByEmail,
  findUserById,
  updateUserPassword,
} from '../users/user.service';
import type { ChangePasswordInput, LoginInput, RegisterInput } from './auth.schemas';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
}

export interface AuthResult {
  user: PublicUser;
  token: string;
}

function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

function signToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.jwtSecret, { expiresIn: '7d' });
}

export async function register(input: RegisterInput): Promise<AuthResult> {
  const existing = await findUserByEmail(input.email);
  if (existing) {
    throw new AppError(409, 'Email já cadastrado');
  }

  const passwordHash = await bcrypt.hash(input.password, env.bcryptRounds);
  const user = await createUser({ name: input.name, email: input.email, passwordHash });

  return { user: toPublicUser(user), token: signToken(user.id) };
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const user = await findUserByEmail(input.email);
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new AppError(401, 'Credenciais inválidas');
  }

  return { user: toPublicUser(user), token: signToken(user.id) };
}

export async function getMe(userId: string): Promise<PublicUser> {
  const user = await findUserById(userId);
  if (!user) {
    throw new AppError(404, 'Usuário não encontrado');
  }
  return toPublicUser(user);
}

export async function changePassword(userId: string, input: ChangePasswordInput): Promise<void> {
  const user = await findUserById(userId);
  if (!user) {
    throw new AppError(404, 'Usuário não encontrado');
  }

  const valid = await bcrypt.compare(input.currentPassword, user.passwordHash);
  if (!valid) {
    throw new AppError(401, 'Senha atual incorreta');
  }

  const passwordHash = await bcrypt.hash(input.newPassword, env.bcryptRounds);
  await updateUserPassword(user.id, passwordHash);
}
