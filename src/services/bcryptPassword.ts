import bcrypt from 'bcrypt';

export class PasswordService {
  private static readonly SALT_ROUNDS = 10;

  /**
   * Hash a plain text password
   * @param password - The user's plain text password
   * @returns Promise<string> - The hashed password
   */
  static async hashPassword(password: string): Promise<string> {
    if (!password) throw new Error('Password is required');
    const hashed = await bcrypt.hash(password, this.SALT_ROUNDS);
    return hashed;
  }

  /**
   * Compare a plain text password with a hashed password
   * @param password - The plain text password provided by the user
   * @param hashedPassword - The stored hashed password
   * @returns Promise<boolean> - True if they match, otherwise false
   */
  static async comparePassword(
    password: string,
    hashedPassword: string
  ): Promise<boolean> {
    if (!password || !hashedPassword) return false;
    return await bcrypt.compare(password, hashedPassword);
  }
}
