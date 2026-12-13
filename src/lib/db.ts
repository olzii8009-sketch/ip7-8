import { Pool } from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL тохируулаагүй байна.");

declare global { var postgresPool: Pool | undefined; }

export const pool = global.postgresPool ?? new Pool({
  connectionString, max: 10,
  idleTimeoutMillis: 30_000, connectionTimeoutMillis: 5_000,
});
if (process.env.NODE_ENV !== "production") global.postgresPool = pool;