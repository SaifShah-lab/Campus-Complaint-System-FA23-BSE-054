# Campus Complaint and Maintenance Management System

Saif Sikandar Shah, FA23-BSE-054
Software Project Management, Fall 2026
Instructor: Mr. Bilal Shabbir Qaisar

React, Node.js and Express with MySQL from XAMPP.

## Run the project

You need XAMPP and Node.js 20 or newer.

1. Open the XAMPP Control Panel and start **Apache** and **MySQL**.
2. Open http://localhost/phpmyadmin, click **Import**, choose `database/cui_complaints.sql` and press the import button.
3. If `server/.env` does not exist (for example after downloading from GitHub), copy `server/.env.example` and name the copy `.env`.
4. Open a terminal in this folder and install the packages (only the first time, needs internet):

   ```
   npm run setup
   ```

5. Start the application:

   ```
   npm start
   ```

6. Open http://localhost:5000

## Login details

| Role | Login ID | Password |
|---|---|---|
| Administrator | admin | admin123 |
| Student | FA23-BSE-054 | student123 |
| Student | DEMO-STUDENT | student123 |

## If something does not work

- **Could not open the database:** start MySQL in XAMPP and import the SQL file.
- **Your MySQL has a password or another port:** change `DB_PASSWORD` or `DB_PORT` in `server/.env`.
- **Port 5000 is busy:** change `PORT` in `server/.env`.
- **Start again with the sample data:** import the SQL file again. This deletes all new complaints.

## Tests

With MySQL running:

```
npm test
```

The tests create their own database and remove it at the end.

## Folders

| Folder | Content |
|---|---|
| `client/src` | React pages and the dark theme |
| `client/dist` | Built pages that the server delivers |
| `server/src` | Express server: login, student and admin routes |
| `server/test` | Automated tests |
| `database` | Database export |
| `report` | Project management report (PDF and Word) |

After changing a file in `client/src`, run `npm run build` and start the server again.
