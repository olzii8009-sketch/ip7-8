import { cookies } from "next/headers";
import { pool } from "@/lib/db";
import { sendResponse } from "@/lib/response";
import { verifyAccessToken } from "@/lib/auth";

export async function GET() {
  const token = (await cookies()).get("access_token")?.value;
  if (!token) return sendResponse("me", 4012, "Нэвтрээгүй байна", [], 401);
  try {
    const payload = await verifyAccessToken(token);
    const result = await pool.query(
      "SELECT id,full_name,email,created_at FROM users WHERE id=$1",
      [payload.sub]
    );
    if (!result.rows[0]) return sendResponse("me", 4013, "Хэрэглэгч олдсонгүй", [], 401);
    return sendResponse("me", 0, "Амжилттай", [result.rows[0]], 200);
  } catch {
    return sendResponse("me", 4014, "Token хүчингүй эсвэл дууссан байна", [], 401);
  }
}