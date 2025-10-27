import { queryDb } from '../utils/queryDb';
import { v4 as uuidv4 } from 'uuid';

export type UserRow = {
  id: string;
  name: string;
  email: string;
  password?: string;
  bankCode?: string;
  accountNumber?: string;
};

export const UserRepository = {
  async create(
    name: string,
    email: string,
    password: string,
    bankCode: string,
    accountNumber: string
  ): Promise<UserRow | undefined> {
    const id = uuidv4();
    const query = `
      INSERT INTO users (id, name, email, password, bankCode, accountNumber)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, name, email, password, bankCode, accountNumber
    `;

    const { rows } = await queryDb({
      query,
      values: [id, name, email, password, bankCode, accountNumber],
    });
    return rows[0];
  },

  async findAll(): Promise<UserRow[]> {
    const { rows } = await queryDb({
      query:
        'SELECT id, name, email, password, bankCode, accountNumber FROM users ORDER BY name ASC',
      values: [],
    });
    return rows;
  },

  async findByEmail(email: string): Promise<UserRow | null> {
    const { rows } = await queryDb({
      query:
        'SELECT id, name, email, password, bankCode, accountNumber FROM users WHERE email = $1',
      values: [email],
    });
    return rows[0] ?? null;
  },
};
