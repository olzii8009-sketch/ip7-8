import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { pool } from "@/lib/db";
import { sendResponse } from "@/lib/response";
import { registerSchema } from "@/lib/validators";

export async function POST(request: NextRequest) {
  let body: unknown;
  try { body = await request.json(); }
  catch { return sendResponse("register", 4001, "JSON хүсэлт буруу байна", [], 400); }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) return sendResponse("register", 4002,
    "Оруулсан мэдээлэл буруу байна",
    parsed.error.issues.map(i => ({ field: i.path.join("."), message: i.message })), 400);

  const { fullName, email, password } = parsed.data;
  try {
    const hash = await bcrypt.hash(password, 12);
    const result = await pool.query(
      `INSERT INTO users(full_name,email,password_hash)
       VALUES($1,$2,$3)
       RETURNING id,full_name,email,created_at`,
      [fullName, email, hash]
    );
    return sendResponse("register", 0, "Хэрэглэгч амжилттай бүртгэгдлээ",
      [result.rows[0]], 201);
  } catch (error) {
    if ((error as { code?: string }).code === "23505")
      return sendResponse("register", 4091, "Энэ имэйл бүртгэлтэй байна", [], 409);
    console.error("Register failed:", error);
    return sendResponse("register", 5002, "Бүртгэл үүсгэх үед алдаа гарлаа", [], 500);
  }
}