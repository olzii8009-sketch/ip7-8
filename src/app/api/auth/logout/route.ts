import { sendResponse } from "@/lib/response";
import { clearAuthCookie } from "@/lib/auth";

export async function POST() {
  await clearAuthCookie();
  return sendResponse("logout", 0, "Амжилттай гарлаа", [], 200);
}