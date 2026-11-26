import "dotenv/config";
import { Pool } from "pg";
import { createPgConfig } from "@electric-sql/pglite/node-postgres";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(__dirname, "../data/devcolab_db");

const createLocalPool = () => {
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }
    const pgConfig = createPgConfig(dataDir);
    return new Pool(pgConfig);
};

let primaryPool;
let localPool = null;
const useLocalExplicitly = process.env.USE_LOCAL_DB === "true" || process.env.DATABASE_URL === "pglite" || !process.env.DATABASE_URL;

const isRemoteDb = Boolean(
    process.env.DATABASE_URL &&
    !process.env.DATABASE_URL.includes("localhost") &&
    !process.env.DATABASE_URL.includes("127.0.0.1") &&
    process.env.DATABASE_URL !== "pglite"
);

if (useLocalExplicitly) {
    primaryPool = createLocalPool();
    console.log(`[Database] Using local embedded PostgreSQL (PGlite) at: ${dataDir}`);
} else {
    primaryPool = new Pool({
        connectionString: process.env.DATABASE_URL,
        connectionTimeoutMillis: 10000,
        ...(isRemoteDb ? { ssl: { rejectUnauthorized: false } } : {})
    });
}

// Resilient pool wrapper that supports transparent fallback to local PGlite if remote is down
const pool = {
    async query(text, params) {
        try {
            return await primaryPool.query(text, params);
        } catch (error) {
            if (!useLocalExplicitly && !localPool && (error.code === "ENOTFOUND" || error.message?.includes("tenant") || error.code === "ECONNREFUSED" || error.code === "ETIMEDOUT")) {
                console.warn(`[Database] Remote PostgreSQL connection failed (${error.message}). Falling back to local embedded PostgreSQL (PGlite)...`);
                localPool = createLocalPool();
                primaryPool = localPool;
                return await primaryPool.query(text, params);
            }
            throw error;
        }
    },
    async connect() {
        try {
            return await primaryPool.connect();
        } catch (error) {
            if (!useLocalExplicitly && !localPool && (error.code === "ENOTFOUND" || error.message?.includes("tenant") || error.code === "ECONNREFUSED" || error.code === "ETIMEDOUT")) {
                console.warn(`[Database] Remote PostgreSQL connect failed (${error.message}). Falling back to local embedded PostgreSQL (PGlite)...`);
                localPool = createLocalPool();
                primaryPool = localPool;
                return await primaryPool.connect();
            }
            throw error;
        }
    },
    on(event, listener) {
        return primaryPool.on(event, listener);
    },
    async end() {
        if (localPool && localPool !== primaryPool) {
            await localPool.end();
        }
        return await primaryPool.end();
    },
};

export default pool;
