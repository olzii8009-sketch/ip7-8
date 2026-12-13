import { NextResponse } from "next/server";

type ApiResponse<T> = {
  action: string; resultCode: number; resultMessage: string;
  data: T[]; len: number; date: string;
};

export function sendResponse<T>(
  action: string, resultCode: number, resultMessage: string,
  data: T[] = [], httpStatus = 200
) {
  const body: ApiResponse<T> = {
    action, resultCode, resultMessage, data,
    len: data.length, date: new Date().toISOString(),
  };
  return NextResponse.json(body, { status: httpStatus });
}