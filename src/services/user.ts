import { UserRepository } from '../repository/user';

export const UserService = {
  async registerUser(
    name: string,
    email: string,
    password: string,
    bankCode: string,
    accountNumber: string
  ) {
    const existing = await UserRepository.findByEmail(email);
    if (existing) {
      return { ok: false, error: 'Email already in use' };
    }
    const user = await UserRepository.create(
      name,
      email,
      password,
      bankCode,
      accountNumber
    );
    return { ok: true, data: user };
  },

  async listUsers() {
    const users = await UserRepository.findAll();
    return { ok: true, data: users };
  },

  async loginUsers(email: string) {
    const user = await UserRepository.findByEmail(email);
    if (!user) return { ok: false, error: 'Email does not exist' };
    return { ok: true, data: user };
  },
};
