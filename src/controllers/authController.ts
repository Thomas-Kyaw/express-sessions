import { Request, Response, NextFunction } from 'express';
import User from '../models/user';

export const register = async (req: Request, res: Response, next: NextFunction) => {
  const { username, password } = req.body;
  try {
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).send('Username already exists');
    }
    const newUser = new User({ username, password });
    await newUser.save();
    (req.session as any).userId = newUser._id;
    res.redirect('/');
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  const { username, password } = req.body;
  try {
    const user = await User.findOne({ username });
    if (!user) {
       return res.status(401).send('Invalid credentials');
    }
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
        return res.status(401).send('Invalid credentials');
    }
    (req.session as any).userId = user._id;
    res.redirect('/');
  } catch (error) {
    next(error);
  }
};

export const logout = (req: Request, res: Response) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).send('Could not log out');
    }
    res.redirect('/');
  });
};

export const getMe = async (req: Request, res: Response, next: NextFunction) => {
    if (!(req.session as any).userId) {
        return res.status(401).json({ user: null });
    }
    try {
        const user = await User.findById((req.session as any).userId);
        res.json({ user: user ? { username: user.username } : null });
    } catch (error) {
        next(error);
    }
}
