import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app';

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
