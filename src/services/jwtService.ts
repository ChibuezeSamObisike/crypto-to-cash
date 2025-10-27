import jwt, { JwtPayload, SignOptions } from 'jsonwebtoken';

export class JwtService {
  private static readonly SECRET = process.env.JWT_SECRET || 'default_secret';
  private static readonly EXPIRES_IN = '7d';

  /**
   * Generate a signed JWT token
   * @param payload - Data to embed in the token (e.g. user info)
   * @param options - Optional custom JWT sign options
   * @returns string - Signed JWT token
   */
  static sign(payload: object, options?: SignOptions): string {
    return jwt.sign(payload, this.SECRET, {
      expiresIn: this.EXPIRES_IN,
      ...options,
    });
  }

  /**
   * Verify a JWT token and return the decoded payload
   * @param token - The JWT token to verify
   * @returns JwtPayload | null - The decoded payload, or null if invalid
   */
  static verify(token: string): JwtPayload | null {
    try {
      return jwt.verify(token, this.SECRET) as JwtPayload;
    } catch {
      return null;
    }
  }

  /**
   * Decode a JWT token without verifying it (useful for debugging)
   * @param token - The JWT token to decode
   * @returns object | null - The decoded data, or null if invalid
   */
  static decode(token: string): JwtPayload | string | null {
    return jwt.decode(token);
  }
}
