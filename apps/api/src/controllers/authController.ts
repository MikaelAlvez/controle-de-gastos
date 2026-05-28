import { Request, Response } from 'express';
import * as authService from '../services/authService';

export const register = async (req: Request, res: Response) => {
  const { name, email, password } = req.body;
  const data = await authService.register(name, email, password);
  res.status(201).json(data);
};

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const data = await authService.login(email, password);
  res.json(data);
};

export const me = async (req: Request, res: Response) => {
  const result = await require('../database/connection').query(
    'SELECT id, name, email FROM users WHERE id = $1',
    [req.userId]
  );
  res.json(result.rows[0]);
};