import { useState } from "react";
import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useLoaderData, useSearchParams } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import prisma from "../db.server";
import { authenticate } from "../shopify.server";

type Period = "day" | "week" | "month" | "year";

interface ChartBucket {
  label: string;
  count: number;
}

function parseDateParam(raw: string | null): Date {
  if (raw && /^\d{4}-\d{2}-\d{2}$/.test(raw)) {
    const [y, m, d] = raw.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d));
  }
  const now = new Date();
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
}

function formatIsoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function getRanges(ref: Date) {
  const y = ref.getUTCFullYear();
  const m = ref.getUTCMonth();
  const day = ref.getUTCDate();

  const dayStart = new Date(Date.UTC(y, m, day, 0, 0, 0));
  const dayEnd = new Date(Date.UTC(y, m, day + 1, 0, 0, 0));

  const dow = (ref.getUTCDay() + 6) % 7; // Monday = 0
  const weekStart = new Date(Date.UTC(y, m, day - dow, 0, 0, 0));
  const weekEnd = new Date(Date.UTC(y, m, day - dow + 7, 0, 0, 0));

  const monthStart = new Date(Date.UTC(y, m, 1, 0, 0, 0));
  const monthEnd = new Date(Date.UTC(y, m + 1, 1, 0, 0, 0));

  const yearStart = new Date(Date.UTC(y, 0, 1, 0, 0, 0));
  const yearEnd = new Date(Date.UTC(y + 1, 0, 1, 0, 0, 0));

  return {
    dayStart,
    dayEnd,
    weekStart,
    weekEnd,
    monthStart,
    monthEnd,
    yearStart,
    yearEnd,
  };
}

function buildBuckets(
  period: Period,
  rangeStart: Date,
  rangeEnd: Date,
  rows: { createdAt: Date }[],
): ChartBucket[] {
  if (period === "day") {
    const counts = Array.from({ length: 24 }, () => 0);
    for (const r of rows) {
      counts[r.createdAt.getUTCHours()] += 1;
    }
    return counts.map((count, h) => ({
      label: `${String(h).padStart(2, "0")}:00`,
      count,
    }));
  }

  if (period === "week") {
    const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const counts = Array.from({ length: 7 }, () => 0);
    for (const r of rows) {
      const idx = Math.floor(
        (r.createdAt.getTime() - rangeStart.getTime()) / (24 * 60 * 60 * 1000),
      );
      if (idx >= 0 && idx < 7) counts[idx] += 1;
    }
    return counts.map((count, i) => {
      const d = new Date(rangeStart.getTime() + i * 24 * 60 * 60 * 1000);
      return {
        label: `${dayNames[i]} ${d.getUTCDate()}`,
        count,
      };
    });
  }

  if (period === "month") {
    const daysInMonth = Math.round(
      (rangeEnd.getTime() - rangeStart.getTime()) / (24 * 60 * 60 * 1000),
    );
    const counts = Array.from({ length: daysInMonth }, () => 0);
    for (const r of rows) {
      const idx = r.createdAt.getUTCDate() - 1;
      if (idx >= 0 && idx < daysInMonth) counts[idx] += 1;
    }
    return counts.map((count, i) => ({
      label: String(i + 1),
      count,
    }));
  }

  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const counts = Array.from({ length: 12 }, () => 0);
  for (const r of rows) {
    counts[r.createdAt.getUTCMonth()] += 1;
  }
  return counts.map((count, i) => ({
    label: monthNames[i],
    count,
  }));
}

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { session } = await authenticate.admin(request);
  const shop = session.shop;
  const url = new URL(request.url);

  const rawPeriod = url.searchParams.get("period");
  const period: Period =
    rawPeriod === "day" ||
    rawPeriod === "week" ||
    rawPeriod === "month" ||
    rawPeriod === "year"
      ? rawPeriod
      : "day";

  const refDate = parseDateParam(url.searchParams.get("date"));
  const dateStr = formatIsoDate(refDate);
  const ranges = getRanges(refDate);

  const rangeMap: Record<Period, { start: Date; end: Date }> = {
    day: { start: ranges.dayStart, end: ranges.dayEnd },
    week: { start: ranges.weekStart, end: ranges.weekEnd },
    month: { start: ranges.monthStart, end: ranges.monthEnd },
    year: { start: ranges.yearStart, end: ranges.yearEnd },
  };
  const activeRange = rangeMap[period];

  const [
    dayCount,
    weekCount,
    monthCount,
    yearCount,
    totalCount,
    filteredRows,
  ] = await Promise.all([
    prisma.subscriber.count({
      where: { shop, createdAt: { gte: ranges.dayStart, lt: ranges.dayEnd } },
    }),
    prisma.subscriber.count({
      where: { shop, createdAt: { gte: ranges.weekStart, lt: ranges.weekEnd } },
    }),
    prisma.subscriber.count({
      where: {
        shop,
        createdAt: { gte: ranges.monthStart, lt: ranges.monthEnd },
      },
    }),
    prisma.subscriber.count({
      where: { shop, createdAt: { gte: ranges.yearStart, lt: ranges.yearEnd } },
    }),
    prisma.subscriber.count({ where: { shop } }),
    prisma.subscriber.findMany({
      where: {
        shop,
        createdAt: { gte: activeRange.start, lt: activeRange.end },
      },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        email: true,
        discountCode: true,
        createdAt: true,
      },
    }),
  ]);

  const buckets = buildBuckets(
    period,
    activeRange.start,
    activeRange.end,
    filteredRows,
  );

  return {
    period,
    dateStr,
    summary: {
      dayCount,
      weekCount,
      monthCount,
      yearCount,
      totalCount,
    },
    buckets,
    subscribers: filteredRows.slice(0, 100).map((r) => ({
      id: r.id,
      email: r.email,
      discountCode: r.discountCode,
      createdAt: r.createdAt.toISOString(),
    })),
  };
};

const cardStyle: React.CSSProperties = {
  background: "#ffffff",
  border: "1px solid #e5e7eb",
  borderRadius: "12px",
  padding: "18px",
  boxShadow: "0 1px 3px rgba(0, 0, 0, 0.04)",
};

export default function AnalyticsPage() {
  const { period, dateStr, summary, buckets, subscribers } =
    useLoaderData<typeof loader>();
  const [, setSearchParams] = useSearchParams();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const setFilter = (nextPeriod: Period, nextDate: string) => {
    setSearchParams({ period: nextPeriod, date: nextDate });
  };

  const todayStr = new Date().toISOString().slice(0, 10);
  const maxBucket = Math.max(1, ...buckets.map((b) => b.count));

  const periodItems: { id: Period; label: string; count: number }[] = [
    { id: "day", label: "Per Day", count: summary.dayCount },
    { id: "week", label: "Per Week", count: summary.weekCount },
    { id: "month", label: "Per Month", count: summary.monthCount },
    { id: "year", label: "Per Year", count: summary.yearCount },
  ];

  const handleExportCsv = () => {
    const header = "Email,Discount Code,Subscribed At (UTC)\n";
    const body = subscribers
      .map(
        (s) =>
          `"${s.email.replace(/"/g, '""')}","${(s.discountCode || "").replace(/"/g, '""')}","${s.createdAt}"`,
      )
      .join("\n");
    const blob = new Blob([header + body], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `subscribers-${period}-${dateStr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <s-page heading="Subscriber Analytics">
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "16px",
          padding: "8px 0 32px 0",
        }}
      >
        {/* Dynamic Filter Bar */}
        <div
          style={{
            ...cardStyle,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            background: "#f8fafc",
          }}
        >
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {periodItems.map((item) => {
              const active = period === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id, dateStr)}
                  style={{
                    padding: "8px 14px",
                    borderRadius: "8px",
                    border: "none",
                    background: active ? "#111827" : "#e5e7eb",
                    color: active ? "#ffffff" : "#374151",
                    fontSize: "13px",
                    fontWeight: 600,
                    cursor: "pointer",
                    transition: "all 150ms ease",
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <label
              htmlFor="analytics-date-picker"
              style={{ fontSize: "13px", fontWeight: 600, color: "#374151" }}
            >
              Select Date:
            </label>
            <input
              id="analytics-date-picker"
              type="date"
              value={dateStr}
              onChange={(e) => {
                if (e.target.value) setFilter(period, e.target.value);
              }}
              style={{
                padding: "7px 10px",
                borderRadius: "8px",
                border: "1px solid #d1d5db",
                fontSize: "13px",
                background: "#ffffff",
                color: "#111827",
              }}
            />
            <button
              type="button"
              onClick={() => setFilter(period, todayStr)}
              style={{
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1px solid #d1d5db",
                background: "#ffffff",
                color: "#374151",
                fontSize: "13px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Today
            </button>
          </div>
        </div>

        {/* Summary KPI Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
            gap: "12px",
          }}
        >
          {periodItems.map((item) => {
            const active = period === item.id;
            return (
              <div
                key={item.id}
                onClick={() => setFilter(item.id, dateStr)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    setFilter(item.id, dateStr);
                  }
                }}
                style={{
                  ...cardStyle,
                  cursor: "pointer",
                  borderColor: active ? "#111827" : "#e5e7eb",
                  background: active ? "#111827" : "#ffffff",
                  color: active ? "#ffffff" : "#111827",
                  transition: "all 180ms ease",
                }}
              >
                <div
                  style={{
                    fontSize: "12px",
                    fontWeight: 600,
                    opacity: active ? 0.8 : 0.65,
                  }}
                >
                  {item.label}
                </div>
                <div
                  style={{
                    fontSize: "28px",
                    fontWeight: 700,
                    marginTop: "6px",
                  }}
                >
                  {item.count}
                </div>
              </div>
            );
          })}

          <div style={cardStyle}>
            <div style={{ fontSize: "12px", fontWeight: 600, color: "#6b7280" }}>
              All-Time Total
            </div>
            <div
              style={{
                fontSize: "28px",
                fontWeight: 700,
                marginTop: "6px",
                color: "#008060",
              }}
            >
              {summary.totalCount}
            </div>
          </div>
        </div>

        {/* Interactive Bar Chart */}
        <div style={cardStyle}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "16px",
            }}
          >
            <div>
              <div
                style={{ fontSize: "15px", fontWeight: 700, color: "#111827" }}
              >
                Subscriptions Breakdown ({period.toUpperCase()} — {dateStr})
              </div>
              <div style={{ fontSize: "12px", color: "#6b7280" }}>
                Hover any bar to see exact count
              </div>
            </div>
            {hoveredIdx !== null && buckets[hoveredIdx] && (
              <div
                style={{
                  padding: "6px 12px",
                  borderRadius: "8px",
                  background: "#f3f4f6",
                  fontSize: "13px",
                  fontWeight: 600,
                  color: "#111827",
                }}
              >
                {buckets[hoveredIdx].label}: {buckets[hoveredIdx].count}{" "}
                subscribers
              </div>
            )}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "flex-end",
              gap: "6px",
              height: "200px",
              padding: "16px 8px 8px 8px",
              borderBottom: "1px solid #e5e7eb",
              overflowX: "auto",
            }}
          >
            {buckets.map((bucket, idx) => {
              const heightPct =
                bucket.count === 0
                  ? 4
                  : Math.max(10, Math.round((bucket.count / maxBucket) * 100));
              const isHovered = hoveredIdx === idx;
              return (
                <div
                  key={bucket.label}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  style={{
                    flex: "1 1 0",
                    minWidth: "18px",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "flex-end",
                    alignItems: "center",
                    gap: "6px",
                    cursor: "pointer",
                  }}
                >
                  <div
                    style={{
                      fontSize: "11px",
                      fontWeight: 600,
                      color: bucket.count > 0 ? "#111827" : "transparent",
                    }}
                  >
                    {bucket.count}
                  </div>
                  <div
                    style={{
                      width: "100%",
                      maxWidth: "36px",
                      height: `${heightPct}%`,
                      borderRadius: "6px 6px 2px 2px",
                      background:
                        bucket.count === 0
                          ? "#e5e7eb"
                          : isHovered
                            ? "#008060"
                            : "#111827",
                      transition: "height 280ms ease, background 150ms ease",
                    }}
                  />
                </div>
              );
            })}
          </div>
          <div
            style={{
              display: "flex",
              gap: "6px",
              padding: "6px 8px 0 8px",
              overflowX: "auto",
            }}
          >
            {buckets.map((bucket) => (
              <div
                key={bucket.label}
                style={{
                  flex: "1 1 0",
                  minWidth: "18px",
                  textAlign: "center",
                  fontSize: "10px",
                  color: "#6b7280",
                  whiteSpace: "nowrap",
                }}
              >
                {bucket.label}
              </div>
            ))}
          </div>
        </div>

        {/* Subscribers Table */}
        <div style={cardStyle}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "14px",
            }}
          >
            <div style={{ fontSize: "15px", fontWeight: 700, color: "#111827" }}>
              Subscribers in Selected Period ({subscribers.length})
            </div>
            <button
              type="button"
              disabled={subscribers.length === 0}
              onClick={handleExportCsv}
              style={{
                padding: "7px 14px",
                borderRadius: "8px",
                border: "1px solid #d1d5db",
                background: "#ffffff",
                color: subscribers.length === 0 ? "#9ca3af" : "#111827",
                fontSize: "13px",
                fontWeight: 600,
                cursor: subscribers.length === 0 ? "not-allowed" : "pointer",
              }}
            >
              Export CSV
            </button>
          </div>

          {subscribers.length === 0 ? (
            <div
              style={{
                padding: "28px",
                textAlign: "center",
                color: "#6b7280",
                fontSize: "14px",
                background: "#f9fafb",
                borderRadius: "8px",
              }}
            >
              No subscribers recorded for this {period} ({dateStr}).
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: "13px",
                }}
              >
                <thead>
                  <tr
                    style={{
                      borderBottom: "1px solid #e5e7eb",
                      textAlign: "left",
                      color: "#6b7280",
                    }}
                  >
                    <th style={{ padding: "10px 8px" }}>Email</th>
                    <th style={{ padding: "10px 8px" }}>Discount Code</th>
                    <th style={{ padding: "10px 8px" }}>Subscribed At</th>
                  </tr>
                </thead>
                <tbody>
                  {subscribers.map((sub) => (
                    <tr
                      key={sub.id}
                      style={{ borderBottom: "1px solid #f3f4f6" }}
                    >
                      <td
                        style={{
                          padding: "10px 8px",
                          fontWeight: 600,
                          color: "#111827",
                        }}
                      >
                        {sub.email}
                      </td>
                      <td style={{ padding: "10px 8px", color: "#374151" }}>
                        {sub.discountCode || "—"}
                      </td>
                      <td style={{ padding: "10px 8px", color: "#6b7280" }}>
                        {new Date(sub.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
