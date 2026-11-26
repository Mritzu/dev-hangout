# Backend Setup

Requires Node.js 20 or newer and PostgreSQL.

1. Copy `.env.example` to `.env` and set `DATABASE_URL` and a long random `JWT_SECRET`.
2. Install dependencies with `npm install`.
3. For a new, empty database, apply the schema with `npm run migrate`.
4. Start the development server with `npm run dev`, or use `npm start` to run it normally.

Migration files use the `NNN_name.sql` naming pattern, run in filename order, and are recorded in `schema_migrations`. Each migration and its history entry are committed in one database transaction.

`001_initial_schema.sql` is a baseline for a new database. For an existing database, back it up and compare its schema with the migration before running it: `CREATE TABLE IF NOT EXISTS` will not reconcile columns or constraints that already exist with different definitions.