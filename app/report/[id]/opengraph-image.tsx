import { ImageResponse } from "next/og";
import { Redis } from "@upstash/redis";

export const alt = "TokenWise AI Cost Analysis Report";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const redis = Redis.fromEnv();

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const report = /^[a-f0-9]{16}$/.test(id)
    ? await redis.get<{
        result: Record<string, unknown>;
      }>(`tokenwise:report:${id}`)
    : null;

  const result = report?.result;
  const current = Number(result?.currentMonthlyCost ?? 0);
  const optimised = Number(result?.optimisedMonthlyCost ?? 0);
  const savings = Number(result?.monthlySavings ?? 0);

  const money = (value: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    }).format(value);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "70px",
          background: "#080f1e",
          color: "white",
          fontFamily: "Arial",
        }}
      >
        <div
          style={{
            color: "#2dd4bf",
            fontSize: 26,
            fontWeight: 700,
          }}
        >
          TOKENWISE AI
        </div>

        <div
          style={{
            fontSize: 52,
            fontWeight: 700,
            marginTop: 25,
          }}
        >
          AI Cost Analysis Report
        </div>

        <div
          style={{
            display: "flex",
            gap: 55,
            marginTop: 65,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: "#94a3b8", fontSize: 22 }}>
              Current monthly cost
            </span>
            <span style={{ fontSize: 38, marginTop: 12 }}>
              {money(current)}
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: "#94a3b8", fontSize: 22 }}>
              Optimised monthly cost
            </span>
            <span style={{ color: "#2dd4bf", fontSize: 38, marginTop: 12 }}>
              {money(optimised)}
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: "#94a3b8", fontSize: 22 }}>
              Monthly savings
            </span>
            <span style={{ color: "#2dd4bf", fontSize: 38, marginTop: 12 }}>
              {money(savings)}
            </span>
          </div>
        </div>

        <div
          style={{
            marginTop: 65,
            fontSize: 22,
            color: "#94a3b8",
          }}
        >
          Optimise smarter. Spend less.
        </div>
      </div>
    ),
    size
  );
}
