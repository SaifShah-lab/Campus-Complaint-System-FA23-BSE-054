import { Router } from 'express';
import { db } from '../db.js';
import { allow } from '../auth.js';

// Module 2: Complaint submission (students only).
const router = Router();
router.use(allow('student'));

router.get('/categories', async (req, res) => {
  const [rows] = await db.query('SELECT id, name FROM categories ORDER BY id');
  res.json(rows);
});

router.get('/complaints', async (req, res) => {
  const [rows] = await db.execute(
    `SELECT c.id, c.title, c.description, c.location, c.status, c.created_at, k.name AS category
       FROM complaints c
       JOIN categories k ON k.id = c.category_id
      WHERE c.student_id = ?
      ORDER BY c.id DESC`,
    [req.user.id]
  );
  res.json(rows);
});

function checkComplaint(input) {
  const errors = {};
  if (!Number.isInteger(input.categoryId) || input.categoryId < 1) errors.categoryId = 'Choose a category.';
  if (input.location.length < 3 || input.location.length > 80) errors.location = 'Write the place in 3 to 80 characters.';
  if (input.title.length < 5 || input.title.length > 100) errors.title = 'Write a title of 5 to 100 characters.';
  if (input.description.length < 10 || input.description.length > 500) {
    errors.description = 'Describe the problem in 10 to 500 characters.';
  }
  return errors;
}

router.post('/complaints', async (req, res) => {
  const body = req.body ?? {};
  const input = {
    categoryId: Number(body.categoryId),
    location: String(body.location ?? '').trim(),
    title: String(body.title ?? '').trim(),
    description: String(body.description ?? '').trim(),
  };

  const errors = checkComplaint(input);
  if (!errors.categoryId) {
    const [found] = await db.execute('SELECT id FROM categories WHERE id = ?', [input.categoryId]);
    if (found.length === 0) errors.categoryId = 'Choose a category.';
  }
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ message: 'Check the marked fields.', errors });
  }

  const [result] = await db.execute(
    `INSERT INTO complaints (student_id, category_id, location, title, description)
     VALUES (?, ?, ?, ?, ?)`,
    [req.user.id, input.categoryId, input.location, input.title, input.description]
  );
  res.status(201).json({ id: result.insertId });
});

export default router;
