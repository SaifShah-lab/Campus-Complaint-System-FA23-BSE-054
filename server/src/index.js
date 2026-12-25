import { db } from './db.js';
import { app } from './app.js';

const port = Number(process.env.PORT) || 5000;

try {
  await db.query('SELECT 1 FROM users LIMIT 1');
} catch (error) {
  console.error('Could not open the database:', error.message || error.code);
  console.error('1. Start MySQL in the XAMPP control panel.');
  console.error('2. Import database/cui_complaints.sql in phpMyAdmin.');
  process.exit(1);
}

app.listen(port, () => console.log(`Open http://localhost:${port} in your browser`));
