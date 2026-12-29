import request from 'supertest';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { setMailTransportForTests, type EmailMessage } from '../src/lib/mailer';

const app = createApp();

const validUser = {
  name: 'Gandalf',
  email: 'gandalf@middleearth.com',
  password: 'mithrandir',
};

async function registerUser(body: object = validUser) {
  return request(app).post('/auth/register').send(body);
}

describe('POST /auth/register', () => {
  it('cria usuário e retorna dados públicos com token (201)', async () => {
    const response = await registerUser();

    expect(response.status).toBe(201);
    expect(response.body.user).toMatchObject({
      name: validUser.name,
      email: validUser.email,
    });
    expect(response.body.user.id).toBeDefined();
    expect(response.body.user.passwordHash).toBeUndefined();
    expect(response.body.user.password).toBeUndefined();
    expect(typeof response.body.token).toBe('string');
  });

  it('rejeita email duplicado (409)', async () => {
    await registerUser();

    const response = await registerUser();

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ error: 'Email já cadastrado' });
  });

  it('rejeita corpo inválido (400)', async () => {
    const casosInvalidos = [
      { ...validUser, email: 'nao-e-email' },
      { ...validUser, password: '123' },
      { email: validUser.email, password: validUser.password },
      {},
    ];

    for (const corpo of casosInvalidos) {
      const response = await registerUser(corpo);
      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    }
  });
});

describe('POST /auth/login', () => {
  it('autentica com credenciais válidas e retorna token (200)', async () => {
    await registerUser();

    const response = await request(app)
      .post('/auth/login')
      .send({ email: validUser.email, password: validUser.password });

    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe(validUser.email);
    expect(response.body.user.passwordHash).toBeUndefined();
    expect(typeof response.body.token).toBe('string');
  });

  it('rejeita senha incorreta (401)', async () => {
    await registerUser();

    const response = await request(app)
      .post('/auth/login')
      .send({ email: validUser.email, password: 'senha-errada' });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: 'Credenciais inválidas' });
  });

  it('rejeita email inexistente com a mesma mensagem (401)', async () => {
    const response = await request(app)
      .post('/auth/login')
      .send({ email: 'ninguem@nowhere.com', password: 'qualquer' });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: 'Credenciais inválidas' });
  });

  it('rejeita corpo inválido (400)', async () => {
    const response = await request(app).post('/auth/login').send({});

    expect(response.status).toBe(400);
  });
});

describe('GET /auth/me', () => {
  it('retorna o usuário autenticado com token válido (200)', async () => {
    const { body } = await registerUser();

    const response = await request(app)
      .get('/auth/me')
      .set('Authorization', `Bearer ${body.token}`);

    expect(response.status).toBe(200);
    expect(response.body.email).toBe(validUser.email);
    expect(response.body.passwordHash).toBeUndefined();
  });

  it('rejeita requisição sem token (401)', async () => {
    const response = await request(app).get('/auth/me');

    expect(response.status).toBe(401);
  });

  it('rejeita token inválido (401)', async () => {
    const response = await request(app)
      .get('/auth/me')
      .set('Authorization', 'Bearer token-lixo');

    expect(response.status).toBe(401);
  });
});

describe('PATCH /auth/password', () => {
  it('altera a senha e permite login com a nova senha (204)', async () => {
    const { body } = await registerUser();

    const response = await request(app)
      .patch('/auth/password')
      .set('Authorization', `Bearer ${body.token}`)
      .send({ currentPassword: validUser.password, newPassword: 'nova-senha-secreta' });

    expect(response.status).toBe(204);

    const oldLogin = await request(app)
      .post('/auth/login')
      .send({ email: validUser.email, password: validUser.password });
    expect(oldLogin.status).toBe(401);

    const newLogin = await request(app)
      .post('/auth/login')
      .send({ email: validUser.email, password: 'nova-senha-secreta' });
    expect(newLogin.status).toBe(200);
  });

  it('rejeita senha atual incorreta (401)', async () => {
    const { body } = await registerUser();

    const response = await request(app)
      .patch('/auth/password')
      .set('Authorization', `Bearer ${body.token}`)
      .send({ currentPassword: 'senha-errada', newPassword: 'nova-senha-secreta' });

    expect(response.status).toBe(401);
    expect(response.body).toEqual({ error: 'Senha atual incorreta' });
  });

  it('rejeita nova senha menor que 6 caracteres ou corpo inválido (400)', async () => {
    const { body } = await registerUser();

    const casosInvalidos = [
      { currentPassword: validUser.password, newPassword: '123' },
      { currentPassword: '', newPassword: 'nova-senha-secreta' },
      {},
    ];

    for (const corpo of casosInvalidos) {
      const response = await request(app)
        .patch('/auth/password')
        .set('Authorization', `Bearer ${body.token}`)
        .send(corpo);
      expect(response.status).toBe(400);
      expect(response.body.error).toBeDefined();
    }
  });

  it('rejeita requisição sem token (401)', async () => {
    const response = await request(app)
      .patch('/auth/password')
      .send({ currentPassword: validUser.password, newPassword: 'nova-senha-secreta' });

    expect(response.status).toBe(401);
  });
});

describe('Gerenciamento de conta e recuperação de senha', () => {
  afterEach(() => {
    setMailTransportForTests(null);
  });

  it('atualiza o nome do perfil via PATCH /auth/me (200)', async () => {
    const { body } = await registerUser();

    const response = await request(app)
      .patch('/auth/me')
      .set('Authorization', `Bearer ${body.token}`)
      .send({ name: 'Gandalf, o Branco' });

    expect(response.status).toBe(200);
    expect(response.body.name).toBe('Gandalf, o Branco');
  });

  it('envia link de recuperação, redefine senha, revoga sessões antigas e impede reuso', async () => {
    const sentEmails: EmailMessage[] = [];
    setMailTransportForTests(async (msg) => {
      sentEmails.push(msg);
    });

    const { body } = await registerUser();
    const oldToken = body.token as string;

    const forgotRes = await request(app)
      .post('/auth/forgot-password')
      .send({ email: validUser.email });
    expect(forgotRes.status).toBe(200);

    const resetEmail = sentEmails.find((m) => m.subject.includes('Recuperação de senha'));
    expect(resetEmail?.previewUrl).toContain('token=');
    const resetToken = new URL(resetEmail!.previewUrl!).searchParams.get('token')!;

    const resetRes = await request(app)
      .post('/auth/reset-password')
      .send({ token: resetToken, newPassword: 'nova-senha-recuperada' });
    expect(resetRes.status).toBe(204);

    // Token antigo deve ser revogado (tokenVersion incrementado)
    const meWithOldToken = await request(app)
      .get('/auth/me')
      .set('Authorization', `Bearer ${oldToken}`);
    expect(meWithOldToken.status).toBe(401);

    // Reuso do mesmo token deve falhar
    const reuseRes = await request(app)
      .post('/auth/reset-password')
      .send({ token: resetToken, newPassword: 'outra-senha' });
    expect(reuseRes.status).toBe(400);

    // Login com a nova senha funciona
    const loginRes = await request(app)
      .post('/auth/login')
      .send({ email: validUser.email, password: 'nova-senha-recuperada' });
    expect(loginRes.status).toBe(200);
  });

  it('verifica o e-mail com o token enviado no cadastro', async () => {
    const sentEmails: EmailMessage[] = [];
    setMailTransportForTests(async (msg) => {
      sentEmails.push(msg);
    });

    const { body } = await registerUser();
    expect(body.user.emailVerified).toBe(false);

    const verifyEmail = sentEmails.find((m) => m.subject.includes('Confirme seu e-mail'));
    expect(verifyEmail?.previewUrl).toContain('token=');
    const verifyToken = new URL(verifyEmail!.previewUrl!).searchParams.get('token')!;

    const verifyRes = await request(app)
      .post('/auth/verify-email')
      .send({ token: verifyToken });
    expect(verifyRes.status).toBe(204);

    const meRes = await request(app)
      .get('/auth/me')
      .set('Authorization', `Bearer ${body.token}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.emailVerified).toBe(true);
  });

  it('encerra todas as sessões via POST /auth/logout-all (204)', async () => {
    const { body } = await registerUser();

    const logoutAllRes = await request(app)
      .post('/auth/logout-all')
      .set('Authorization', `Bearer ${body.token}`);
    expect(logoutAllRes.status).toBe(204);

    const meRes = await request(app)
      .get('/auth/me')
      .set('Authorization', `Bearer ${body.token}`);
    expect(meRes.status).toBe(401);
  });

  it('exclui a conta mediante confirmação de senha via DELETE /auth/me (204)', async () => {
    const { body } = await registerUser();

    const wrongPassRes = await request(app)
      .delete('/auth/me')
      .set('Authorization', `Bearer ${body.token}`)
      .send({ password: 'errada' });
    expect(wrongPassRes.status).toBe(401);

    const deleteRes = await request(app)
      .delete('/auth/me')
      .set('Authorization', `Bearer ${body.token}`)
      .send({ password: validUser.password });
    expect(deleteRes.status).toBe(204);

    const meRes = await request(app)
      .get('/auth/me')
      .set('Authorization', `Bearer ${body.token}`);
    expect(meRes.status).toBe(401);
  });
});
