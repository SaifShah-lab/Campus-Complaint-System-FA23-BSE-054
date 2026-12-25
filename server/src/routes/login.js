import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../db.js';
import { createToken } from '../auth.js';

// Module 1: Login. The same form is used by students and the administrator.
const router = Router();

router.post('/', async (req, res) => {
  const loginId = String(req.body?.loginId ?? '').trim();
  const password = String(req.body?.password ?? '');

  if (!loginId || !password) {
    return res.status(400).json({ message: 'Enter your login ID and password.' });
  }

  const [rows] = await db.execute('SELECT * FROM users WHERE login_id = ?', [loginId]);
  const user = rows[0];
  const correct = user && (await bcrypt.compare(password, user.password_hash));

  if (!correct) {
    return res.status(401).json({ message: 'Login ID or password is wrong.' });
  }

  res.json({
    token: createToken(user),
    user: { name: user.full_name, loginId: user.login_id, role: user.role },
  });
});

export default router;
