import { pool } from "@/lib/db";
import { sendResponse } from "@/lib/response";

export async function POST() {
  try {
    const result = await pool.query(
      "SELECT NOW() AS database_time, current_database() AS database_name"
    );
    return sendResponse("db_check", 0, "Өгөгдлийн сантай амжилттай холбогдлоо", [{
      connected: true, database: result.rows[0].database_name,
      databaseTime: result.rows[0].database_time,
    }], 200);
  } catch (error) {
    console.error("Database check failed:", error);
    return sendResponse("db_check", 5001,
      "Өгөгдлийн сантай холбогдож чадсангүй", [{ connected: false }], 503);
  }
}