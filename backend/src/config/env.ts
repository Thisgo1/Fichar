import 'dotenv/config';

const isTest = process.env.NODE_ENV === 'test';

export const env = {
  port: Number(process.env.PORT ?? 3000),
  jwtSecret: process.env.JWT_SECRET ?? 'dev-secret-troque-em-producao',
  bcryptRounds: isTest ? 4 : 10,
};
