import { describe, expect, it } from 'vitest';
import { createUser, findUserByEmail } from '../src/modules/users/user.service';

describe('user.service', () => {
  it('cria um usuário e o encontra pelo email', async () => {
    const created = await createUser({
      name: 'Gandalf',
      email: 'gandalf@middleearth.com',
      passwordHash: 'hash-fake',
    });

    expect(created.id).toBeDefined();
    expect(created.createdAt).toBeInstanceOf(Date);

    const found = await findUserByEmail('gandalf@middleearth.com');
    expect(found).not.toBeNull();
    expect(found?.name).toBe('Gandalf');
  });

  it('rejeita email duplicado', async () => {
    await createUser({
      name: 'Frodo',
      email: 'frodo@shire.com',
      passwordHash: 'hash-fake',
    });

    await expect(
      createUser({
        name: 'Outro Frodo',
        email: 'frodo@shire.com',
        passwordHash: 'outro-hash',
      }),
    ).rejects.toThrow();
  });
});
