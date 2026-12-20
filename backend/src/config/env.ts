import 'dotenv/config';

const isTest = process.env.NODE_ENV === 'test';
const isProduction = process.env.NODE_ENV === 'production';

function resolveJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (secret) {
    return secret;
  }
  if (isProduction) {
    throw new Error('JWT_SECRET é obrigatório em produção');
  }
  return 'dev-secret-troque-em-producao';
}

function parseCorsOrigins(raw: string | undefined): string[] {
  if (!raw) {
    return [];
  }
  return raw
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
}

export const env = {
  port: Number(process.env.PORT ?? 3000),
  jwtSecret: resolveJwtSecret(),
  bcryptRounds: isTest ? 4 : 10,
  isProduction,
  corsOrigins: parseCorsOrigins(process.env.CORS_ORIGIN),
};
