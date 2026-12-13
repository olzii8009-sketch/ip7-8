import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { pool } from "@/lib/db";
import { sendResponse } from "@/lib/response";
import { loginSchema } from "@/lib/validators";
import { createAccessToken, setAuthCookie } from "@/lib/auth";

export async function POST(request: NextRequest) {
  let body: unknown;
  try { body = await request.json(); }
  catch { return sendResponse("login", 4001, "JSON хүсэлт буруу байна", [], 400); }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success)
    return sendResponse("login", 4002, "Имэйл эсвэл нууц үгийн формат буруу байна", [], 400);

  const { email, password } = parsed.data;
  try {
    const result = await pool.query(
      "SELECT id,full_name,email,password_hash FROM users WHERE email=$1 LIMIT 1",
      [email]
    );
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash)))
      return sendResponse("login", 4011, "Имэйл эсвэл нууц үг буруу байна", [], 401);

    const token = await createAccessToken({ id: String(user.id), email: user.email });
    await setAuthCookie(token);
    return sendResponse("login", 0, "Амжилттай нэвтэрлээ", [{
      id: user.id, fullName: user.full_name, email: user.email,
    }], 200);
  } catch (error) {
    console.error("Login failed:", error);
    return sendResponse("login", 5003, "Нэвтрэх үед серверийн алдаа гарлаа", [], 500);
  }
}