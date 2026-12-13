import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const value = process.env.JWT_SECRET;
if (!value || value.length < 32) throw new Error("JWT_SECRET 32+ тэмдэгт байх ёстой.");
const secret = new TextEncoder().encode(value);

export async function createAccessToken(user: { id: string; email: string }) {
  return new SignJWT({ email: user.email })
    .setProtectedHeader({ alg: "HS256" }).setSubject(user.id)
    .setIssuedAt().setExpirationTime("30m").sign(secret);
}

export async function verifyAccessToken(token: string) {
  const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] });
  return payload;
}

export async function setAuthCookie(token: string) {
  const jar = await cookies();
  jar.set("access_token", token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", path: "/", maxAge: 1800,
  });
}

export async function clearAuthCookie() {
  const jar = await cookies();
  jar.set("access_token", "", { httpOnly: true, path: "/", maxAge: 0 });
}