import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import {
  registerUser,
  loginUser,
  refreshAccessToken,
  logoutUser,
} from '../services/auth.service';

const REFRESH_TOKEN_COOKIE = 'refreshToken';

/**
 * Register a new user
 * POST /auth/register
 */
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { email, password, name } = req.body;

    // Register user
    const { accessToken, refreshToken } = await registerUser({
      email,
      password,
      name,
    });

    // Set refresh token as httpOnly cookie
    res.cookie(REFRESH_TOKEN_COOKIE, refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // Return access token
    res.status(201).json({
      message: 'User registered successfully',
      accessToken,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'Email already registered') {
        res.status(409).json({ error: error.message });
        return;
      }
    }

    res.status(500).json({ error: 'Registration failed' });
  }
};

/**
 * Login an existing user
 * POST /auth/login
 */
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    // Validate input
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { email, password } = req.body;

    // Login user
    const { accessToken, refreshToken } = await loginUser({ email, password });

    // Set refresh token as httpOnly cookie
    res.cookie(REFRESH_TOKEN_COOKIE, refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // Return access token
    res.status(200).json({
      message: 'Login successful',
      accessToken,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === 'Invalid credentials') {
        res.status(401).json({ error: error.message });
        return;
      }
    }

    res.status(500).json({ error: 'Login failed' });
  }
};

/**
 * Refresh access token
 * POST /auth/refresh
 */
export const refresh = async (req: Request, res: Response): Promise<void> => {
  try {
    // Get refresh token from cookie
    const refreshToken = req.cookies[REFRESH_TOKEN_COOKIE];

    if (!refreshToken) {
      res.status(401).json({ error: 'Refresh token is required' });
      return;
    }

    // Refresh access token
    const { accessToken, refreshToken: newRefreshToken } =
      await refreshAccessToken(refreshToken);

    // Set new refresh token as httpOnly cookie
    res.cookie(REFRESH_TOKEN_COOKIE, newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // Return new access token
    res.status(200).json({
      message: 'Token refreshed successfully',
      accessToken,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (
        error.message === 'Invalid refresh token' ||
        error.message === 'Refresh token has expired'
      ) {
        res.status(401).json({ error: error.message });
        return;
      }
    }

    res.status(500).json({ error: 'Token refresh failed' });
  }
};

/**
 * Logout user
 * POST /auth/logout
 */
export const logout = async (req: Request, res: Response): Promise<void> => {
  try {
    // Get refresh token from cookie
    const refreshToken = req.cookies[REFRESH_TOKEN_COOKIE];

    if (refreshToken) {
      // Delete refresh token from database
      await logoutUser(refreshToken);
    }

    // Clear refresh token cookie
    res.clearCookie(REFRESH_TOKEN_COOKIE);

    res.status(200).json({
      message: 'Logout successful',
    });
  } catch (error) {
    res.status(500).json({ error: 'Logout failed' });
  }
};
