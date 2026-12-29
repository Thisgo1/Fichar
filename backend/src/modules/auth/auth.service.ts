import crypto from 'node:crypto';
import type { User } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { AppError } from '../../errors/app-error';
import { sendEmailVerificationEmail, sendPasswordResetEmail } from '../../lib/mailer';
import { prisma } from '../../lib/prisma';
import {
  createUser,
  deleteUserById,
  findUserByEmail,
  findUserById,
  incrementUserTokenVersion,
  updateUserPassword,
  updateUserProfile,
} from '../users/user.service';
import type {
  ChangePasswordInput,
  DeleteAccountInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  UpdateProfileInput,
  VerifyEmailInput,
} from './auth.schemas';

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hora
const VERIFY_TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 horas

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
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
    emailVerified: user.emailVerified,
    createdAt: user.createdAt,
  };
}

function signToken(userId: string, tokenVersion: number): string {
  return jwt.sign({ sub: userId, ver: tokenVersion }, env.jwtSecret, { expiresIn: '7d' });
}

function generateTokenPair(): { rawToken: string; tokenHash: string } {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  return { rawToken, tokenHash };
}

function hashToken(rawToken: string): string {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

async function issueEmailVerification(user: User): Promise<void> {
  const { rawToken, tokenHash } = generateTokenPair();
  const expiresAt = new Date(Date.now() + VERIFY_TOKEN_TTL_MS);

  await prisma.$transaction([
    prisma.emailVerificationToken.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: new Date() },
    }),
    prisma.emailVerificationToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    }),
  ]);

  const verifyUrl = `${env.appUrl}/verify-email?token=${encodeURIComponent(rawToken)}`;
  await sendEmailVerificationEmail(user.email, user.name, verifyUrl);
}

export async function register(input: RegisterInput): Promise<AuthResult> {
  const existing = await findUserByEmail(input.email);
  if (existing) {
    throw new AppError(409, 'Email já cadastrado');
  }

  const passwordHash = await bcrypt.hash(input.password, env.bcryptRounds);
  const user = await createUser({ name: input.name, email: input.email, passwordHash });

  try {
    await issueEmailVerification(user);
  } catch (err) {
    if (!env.isTest) {
      console.error('[auth] Falha ao enviar e-mail de verificação:', err);
    }
  }

  return { user: toPublicUser(user), token: signToken(user.id, user.tokenVersion) };
}

export async function login(input: LoginInput): Promise<AuthResult> {
  const user = await findUserByEmail(input.email);
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
    throw new AppError(401, 'Credenciais inválidas');
  }

  return { user: toPublicUser(user), token: signToken(user.id, user.tokenVersion) };
}

export async function getMe(userId: string): Promise<PublicUser> {
  const user = await findUserById(userId);
  if (!user) {
    throw new AppError(404, 'Usuário não encontrado');
  }
  return toPublicUser(user);
}

export async function updateProfile(userId: string, input: UpdateProfileInput): Promise<PublicUser> {
  const user = await findUserById(userId);
  if (!user) {
    throw new AppError(404, 'Usuário não encontrado');
  }
  const updated = await updateUserProfile(user.id, { name: input.name });
  return toPublicUser(updated);
}

export async function changePassword(userId: string, input: ChangePasswordInput): Promise<string> {
  const user = await findUserById(userId);
  if (!user) {
    throw new AppError(404, 'Usuário não encontrado');
  }

  const valid = await bcrypt.compare(input.currentPassword, user.passwordHash);
  if (!valid) {
    throw new AppError(401, 'Senha atual incorreta');
  }

  const passwordHash = await bcrypt.hash(input.newPassword, env.bcryptRounds);
  const updated = await updateUserPassword(user.id, passwordHash);
  return signToken(updated.id, updated.tokenVersion);
}

export async function logoutAllSessions(userId: string): Promise<void> {
  const user = await findUserById(userId);
  if (!user) {
    throw new AppError(404, 'Usuário não encontrado');
  }
  await incrementUserTokenVersion(user.id);
}

export async function forgotPassword(input: ForgotPasswordInput): Promise<void> {
  const user = await findUserByEmail(input.email);
  if (!user) {
    return;
  }

  const { rawToken, tokenHash } = generateTokenPair();
  const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS);

  await prisma.$transaction([
    prisma.passwordResetToken.updateMany({
      where: { userId: user.id, usedAt: null },
      data: { usedAt: new Date() },
    }),
    prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    }),
  ]);

  const resetUrl = `${env.appUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;
  await sendPasswordResetEmail(user.email, user.name, resetUrl);
}

export async function resetPassword(input: ResetPasswordInput): Promise<void> {
  const tokenHash = hashToken(input.token);
  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash },
  });

  if (!record || record.usedAt !== null || record.expiresAt <= new Date()) {
    throw new AppError(400, 'Token de recuperação inválido ou expirado');
  }

  const passwordHash = await bcrypt.hash(input.newPassword, env.bcryptRounds);
  const now = new Date();

  await prisma.$transaction([
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { usedAt: now },
    }),
    prisma.passwordResetToken.updateMany({
      where: { userId: record.userId, usedAt: null, id: { not: record.id } },
      data: { usedAt: now },
    }),
    prisma.user.update({
      where: { id: record.userId },
      data: {
        passwordHash,
        tokenVersion: { increment: 1 },
      },
    }),
  ]);
}

export async function resendVerificationEmail(userId: string): Promise<{ alreadyVerified: boolean }> {
  const user = await findUserById(userId);
  if (!user) {
    throw new AppError(404, 'Usuário não encontrado');
  }
  if (user.emailVerified) {
    return { alreadyVerified: true };
  }

  await issueEmailVerification(user);
  return { alreadyVerified: false };
}

export async function verifyEmail(input: VerifyEmailInput): Promise<void> {
  const tokenHash = hashToken(input.token);
  const record = await prisma.emailVerificationToken.findUnique({
    where: { tokenHash },
  });

  if (!record || record.usedAt !== null || record.expiresAt <= new Date()) {
    throw new AppError(400, 'Token de verificação inválido ou expirado');
  }

  const now = new Date();
  await prisma.$transaction([
    prisma.emailVerificationToken.update({
      where: { id: record.id },
      data: { usedAt: now },
    }),
    prisma.emailVerificationToken.updateMany({
      where: { userId: record.userId, usedAt: null, id: { not: record.id } },
      data: { usedAt: now },
    }),
    prisma.user.update({
      where: { id: record.userId },
      data: { emailVerified: true },
    }),
  ]);
}

export async function deleteAccount(userId: string, input: DeleteAccountInput): Promise<void> {
  const user = await findUserById(userId);
  if (!user) {
    throw new AppError(404, 'Usuário não encontrado');
  }

  const valid = await bcrypt.compare(input.password, user.passwordHash);
  if (!valid) {
    throw new AppError(401, 'Senha incorreta');
  }

  await deleteUserById(user.id);
}
