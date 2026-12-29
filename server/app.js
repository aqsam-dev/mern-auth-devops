import express from 'express';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from './User.js';

const app = express();
app.use(express.json(), cookieParser());

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 50 });
const cookie = { httpOnly: true, sameSite: 'strict', secure: process.env.COOKIE_SECURE === 'true' };

function read(body = {}) {
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  return { email, password };
}

function login(res, user, status = 200) {
  const token = jwt.sign({ email: user.email }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.cookie('token', token, { ...cookie, maxAge: 3600000 }).status(status).json({ email: user.email });
}

app.get('/api/health', (req, res) => {
  const up = mongoose.connection.readyState === 1;
  res.status(up ? 200 : 503).json({ status: up ? 'ok' : 'database down' });
});

app.post('/api/signup', limiter, async (req, res) => {
  const { email, password } = read(req.body);
  if (!email.includes('@') || password.length < 8)
    return res.status(400).json({ error: 'Enter a valid email and at least 8 characters.' });
  if (await User.findOne({ email }))
    return res.status(409).json({ error: 'That email is already registered.' });
  const user = await User.create({ email, passwordHash: await bcrypt.hash(password, 10) });
  login(res, user, 201);
});

app.post('/api/login', limiter, async (req, res) => {
  const { email, password } = read(req.body);
  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.passwordHash)))
    return res.status(401).json({ error: 'Wrong email or password.' });
  login(res, user);
});

app.get('/api/me', (req, res) => {
  try {
    const { email } = jwt.verify(req.cookies.token, process.env.JWT_SECRET);
    res.json({ email });
  } catch {
    res.status(401).json({ error: 'Not logged in.' });
  }
});

app.post('/api/logout', (req, res) => res.clearCookie('token', cookie).status(204).end());

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: 'Something went wrong.' });
});

export default app;
