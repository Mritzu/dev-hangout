import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import pool from "../config/db.js";

const migrationsDirectory = fileURLToPath(
    new URL("../migrations/", import.meta.url)
);

export const runMigrations = async ({ closePool = false } = {}) => {
    const client = await pool.connect();

    try {
        await client.query(`
            CREATE TABLE IF NOT EXISTS schema_migrations (
                version TEXT PRIMARY KEY,
                applied_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
        `);

        const migrationFiles = (await readdir(migrationsDirectory))
            .filter((fileName) => /^\d+_[a-z0-9_-]+\.sql$/i.test(fileName))
            .sort();

        for (const fileName of migrationFiles) {
            const version = path.basename(fileName, ".sql");
            const applied = await client.query(
                "SELECT 1 FROM schema_migrations WHERE version = $1",
                [version]
            );

            if (applied.rowCount > 0) continue;

            const sql = await readFile(
                path.join(migrationsDirectory, fileName),
                "utf8"
            );

            await client.query("BEGIN");
            try {
                await client.query(sql);
                await client.query(
                    "INSERT INTO schema_migrations (version) VALUES ($1)",
                    [version]
                );
                await client.query("COMMIT");
                console.log(`[Migrations] Applied migration ${version}`);
            } catch (error) {
                await client.query("ROLLBACK");
                throw error;
            }
        }
    } finally {
        client.release();
        if (closePool) {
            await pool.end();
        }
    }
};

const isMainModule = process.argv[1] && process.argv[1].endsWith("migrate.js");
if (isMainModule) {
    runMigrations({ closePool: true }).catch((error) => {
        console.error("Database migration failed:", error.message);
        process.exitCode = 1;
    });
}
