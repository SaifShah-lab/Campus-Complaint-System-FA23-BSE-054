import { Router } from 'express';
import { db } from '../db.js';
import { allow } from '../auth.js';

// Module 3: Complaint management (administrator only).
const router = Router();
router.use(allow('admin'));

const STATUSES = ['Pending', 'In Progress', 'Resolved'];

router.get('/complaints', async (req, res) => {
  const [rows] = await db.query(
    `SELECT c.id, c.title, c.description, c.location, c.status, c.created_at,
            k.name AS category, u.full_name AS student, u.login_id AS reg_no
       FROM complaints c
       JOIN categories k ON k.id = c.category_id
       JOIN users u ON u.id = c.student_id
      ORDER BY c.id DESC`
  );
  res.json(rows);
});

router.patch('/complaints/:id/status', async (req, res) => {
  const { status } = req.body ?? {};
  if (!STATUSES.includes(status)) {
    return res.status(400).json({ message: 'Status must be Pending, In Progress or Resolved.' });
  }
  const [result] = await db.execute('UPDATE complaints SET status = ? WHERE id = ?', [status, req.params.id]);
  if (result.affectedRows === 0) {
    return res.status(404).json({ message: 'This complaint does not exist.' });
  }
  res.json({ id: Number(req.params.id), status });
});

router.get('/summary', async (req, res) => {
  const [rows] = await db.query(
    `SELECT k.name AS category,
            CAST(COALESCE(SUM(c.status = 'Pending'), 0) AS SIGNED)     AS pending,
            CAST(COALESCE(SUM(c.status = 'In Progress'), 0) AS SIGNED) AS inProgress,
            CAST(COALESCE(SUM(c.status = 'Resolved'), 0) AS SIGNED)    AS resolved,
            COUNT(c.id) AS total
       FROM categories k
       LEFT JOIN complaints c ON c.category_id = k.id
      GROUP BY k.id, k.name
      ORDER BY k.id`
  );
  const add = (field) => rows.reduce((sum, row) => sum + Number(row[field]), 0);
  res.json({
    categories: rows,
    totals: { pending: add('pending'), inProgress: add('inProgress'), resolved: add('resolved'), total: add('total') },
  });
});

export default router;
