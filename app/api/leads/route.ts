
import { NextRequest, NextResponse } from "next/server";
import { Redis } from "@upstash/redis";
import { Ratelimit } from "@upstash/ratelimit";
import { Resend } from "resend";
import { z } from "zod";


const LeadSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  company: z.string().trim().max(120).optional().default(""),
  message: z.string().trim().max(2000).optional().default(""),
});

const redis = Redis.fromEnv();

const limiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(5, "1 h"),
  prefix: "tokenwise:leads",
});

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";

    const { success } = await limiter.limit(ip);

    if (!success) {
      return NextResponse.json(
        { error: "Too many submissions. Please try again later." },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = LeadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide valid lead details." },
        { status: 400 }
      );
    }

    const { name, email, company, message } = parsed.data;

    const recipient = process.env.LEAD_TO_EMAIL;
    const sender = process.env.LEAD_FROM_EMAIL;

    if (!recipient || !sender || !process.env.RESEND_API_KEY) {
      return NextResponse.json(
        { error: "Lead email service is not configured." },
        { status: 500 }
      );
    }

    const result = await resend.emails.send({
      from: sender,
      to: recipient,
      replyTo: email,
      subject: `New TokenWise AI enquiry from ${name}`,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        `Company: ${company || "Not provided"}`,
        `Message: ${message || "Not provided"}`,
      ].join("\n"),
    });

    if (result.error) {
      console.error("Lead email delivery failed:", result.error);
      return NextResponse.json(
        { error: "Unable to send your enquiry right now." },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { success: true, message: "Your enquiry has been submitted." },
      { status: 200 }
    );
  } catch (error) {
    console.error("Lead API error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
