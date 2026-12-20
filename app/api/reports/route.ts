import { NextRequest, NextResponse } from "next/server";
import { Redis } from "@upstash/redis";
import { randomUUID } from "crypto";

const redis = Redis.fromEnv();
const REPORT_TTL_SECONDS = 60 * 60 * 24 * 30;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (
      !body ||
      typeof body !== "object" ||
      !body.result ||
      typeof body.result !== "object"
    ) {
      return NextResponse.json(
        { error: "A valid cost analysis is required." },
        { status: 400 }
      );
    }

    const reportId = randomUUID().replaceAll("-", "").slice(0, 16);

    await redis.set(
      `tokenwise:report:${reportId}`,
      {
        result: body.result,
        createdAt: new Date().toISOString(),
      },
      { ex: REPORT_TTL_SECONDS }
    );

    return NextResponse.json({
      id: reportId,
      url: `/report/${reportId}`,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to create the report." },
      { status: 500 }
    );
  }
}
