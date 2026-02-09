import { PrismaClient } from '@prisma/client';
import {
  hashPassword,
  comparePassword,
  hashToken,
  compareToken,
} from '../utils/password.utils';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt.utils';

const prisma = new PrismaClient();

interface RegisterInput {
  email: string;
  password: string;
  name?: string;
}

interface LoginInput {
  email: string;
  password: string;
}

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

/**
 * Register a new user
 */
export const registerUser = async (
  input: RegisterInput
): Promise<AuthTokens> => {
  const { email, password, name } = input;

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    throw new Error('Email already registered');
  }

  // Hash password
  const hashedPassword = await hashPassword(password);

  // Create user
  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      name,
    },
  });

  // Generate tokens
  const accessToken = generateAccessToken({
    userId: user.id,
    email: user.email,
  });

  const refreshToken = generateRefreshToken({
    userId: user.id,
    email: user.email,
  });

  // Hash and store refresh token
  const hashedRefreshToken = await hashToken(refreshToken);

  await prisma.refreshToken.create({
    data: {
      token: hashedRefreshToken,
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    },
  });

  return { accessToken, refreshToken };
};

/**
 * Login an existing user
 */
export const loginUser = async (input: LoginInput): Promise<AuthTokens> => {
  const { email, password } = input;

  // Find user
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    throw new Error('Invalid credentials');
  }

  // Verify password
  const isPasswordValid = await comparePassword(password, user.password);

  if (!isPasswordValid) {
    throw new Error('Invalid credentials');
  }

  // Generate tokens
  const accessToken = generateAccessToken({
    userId: user.id,
    email: user.email,
  });

  const refreshToken = generateRefreshToken({
    userId: user.id,
    email: user.email,
  });

  // Hash and store refresh token
  const hashedRefreshToken = await hashToken(refreshToken);

  await prisma.refreshToken.create({
    data: {
      token: hashedRefreshToken,
      userId: user.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    },
  });

  return { accessToken, refreshToken };
};

/**
 * Refresh access token using refresh token
 */
export const refreshAccessToken = async (
  refreshToken: string
): Promise<AuthTokens> => {
  // Verify refresh token JWT
  const decoded = verifyRefreshToken(refreshToken);

  // Find all refresh tokens for this user
  const userTokens = await prisma.refreshToken.findMany({
    where: {
      userId: decoded.userId,
    },
  });

  // Find matching hashed token
  let matchedToken = null;
  for (const dbToken of userTokens) {
    const isMatch = await compareToken(refreshToken, dbToken.token);
    if (isMatch) {
      matchedToken = dbToken;
      break;
    }
  }

  if (!matchedToken) {
    throw new Error('Invalid refresh token');
  }

  // Check if token has expired
  if (matchedToken.expiresAt < new Date()) {
    await prisma.refreshToken.delete({
      where: { id: matchedToken.id },
    });
    throw new Error('Refresh token has expired');
  }

  // Delete old refresh token (rotation)
  await prisma.refreshToken.delete({
    where: { id: matchedToken.id },
  });

  // Generate new tokens
  const newAccessToken = generateAccessToken({
    userId: decoded.userId,
    email: decoded.email,
  });

  const newRefreshToken = generateRefreshToken({
    userId: decoded.userId,
    email: decoded.email,
  });

  // Hash and store new refresh token
  const hashedNewRefreshToken = await hashToken(newRefreshToken);

  await prisma.refreshToken.create({
    data: {
      token: hashedNewRefreshToken,
      userId: decoded.userId,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    },
  });

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

/**
 * Logout user by deleting refresh token
 */
export const logoutUser = async (refreshToken: string): Promise<void> => {
  // Verify refresh token
  const decoded = verifyRefreshToken(refreshToken);

  // Find and delete matching refresh token
  const userTokens = await prisma.refreshToken.findMany({
    where: {
      userId: decoded.userId,
    },
  });

  for (const dbToken of userTokens) {
    const isMatch = await compareToken(refreshToken, dbToken.token);
    if (isMatch) {
      await prisma.refreshToken.delete({
        where: { id: dbToken.id },
      });
      return;
    }
  }
};
