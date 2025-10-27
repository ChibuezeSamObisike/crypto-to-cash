import { Request, Response, NextFunction, RequestHandler } from 'express';
import { JwtService } from '../services/jwtService';

export const authMiddleWare = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const header = req.headers['authorization']?.split('Bearer ')[1];
  if (!header) {
    return res.status(401).json({
      ok: false,
      error: 'No JWT in the header',
    });
  }
  const isVerified = JwtService.verify(header.toString());
  if (!isVerified) {
    return res.status(403).json({
      ok: false,
      error: 'You bastard you won hack abi!!',
      jwt: header,
    });
  }
  next();
};
