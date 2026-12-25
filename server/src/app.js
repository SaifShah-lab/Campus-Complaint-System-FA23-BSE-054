import { fileURLToPath } from 'node:url';
import express from 'express';
import login from './routes/login.js';
import student from './routes/student.js';
import admin from './routes/admin.js';

const clientFolder = fileURLToPath(new URL('../../client/dist', import.meta.url));

export const app = express();
app.use(express.json({ limit: '20kb' }));

app.use('/api/login', login);
app.use('/api/student', student);
app.use('/api/admin', admin);
app.use('/api', (req, res) => res.status(404).json({ message: 'Address not found.' }));

// The built React pages are served from the same address as the API.
app.use(express.static(clientFolder));
app.use((req, res) => res.sendFile('index.html', { root: clientFolder }));

app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'The request is not valid.' });
  console.error(error.message || error.code);
  res.status(500).json({ message: 'The server could not complete this. Check that MySQL is running in XAMPP.' });
});
