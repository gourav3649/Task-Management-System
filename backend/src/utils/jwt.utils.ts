import jwt from 'jsonwebtoken';

interface TokenPayload {
  userId: string;
  email: string;
}

/**
 * Generate an access token (short-lived)
 * @param payload - User data to encode in token
 * @returns JWT access token
 */
export const generateAccessToken = (payload: TokenPayload): string => {
  const secret = process.env.ACCESS_TOKEN_SECRET;
  if (!secret) {
    throw new Error('ACCESS_TOKEN_SECRET is not defined');
  }

  return jwt.sign(payload, secret, {
    expiresIn: '15m',
  });
};

/**
 * Generate a refresh token (long-lived)
 * @param payload - User data to encode in token
 * @returns JWT refresh token
 */
export const generateRefreshToken = (payload: TokenPayload): string => {
  const secret = process.env.REFRESH_TOKEN_SECRET;
  if (!secret) {
    throw new Error('REFRESH_TOKEN_SECRET is not defined');
  }

  return jwt.sign(payload, secret, {
    expiresIn: '7d',
  });
};

/**
 * Verify an access token
 * @param token - JWT access token
 * @returns Decoded token payload
 */
export const verifyAccessToken = (token: string): TokenPayload => {
  const secret = process.env.ACCESS_TOKEN_SECRET;
  if (!secret) {
    throw new Error('ACCESS_TOKEN_SECRET is not defined');
  }

  return jwt.verify(token, secret) as TokenPayload;
};

/**
 * Verify a refresh token
 * @param token - JWT refresh token
 * @returns Decoded token payload
 */
export const verifyRefreshToken = (token: string): TokenPayload => {
  const secret = process.env.REFRESH_TOKEN_SECRET;
  if (!secret) {
    throw new Error('REFRESH_TOKEN_SECRET is not defined');
  }

  return jwt.verify(token, secret) as TokenPayload;
};
