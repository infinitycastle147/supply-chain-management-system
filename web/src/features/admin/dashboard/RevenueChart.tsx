import { Bar, BarChart, CartesianGrid, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface RevenueChartProps<T> {
  title: string;
  data: T[] | undefined;
  xKey: keyof T & string;
  yKey: keyof T & string;
  isLoading?: boolean;
  /** An optional lead figure next to the title — e.g. the total this chart breaks down. */
  headline?: { value: string | number; unit?: string };
}

const currency = (value: number) =>
  `₹${value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value.toFixed(0)}`;

/**
 * One series, so no legend — the card title names it. Grid and axes are
 * recessive (horizontal rules only, no axis lines, no tick marks) so the bars
 * are the only thing with weight.
 */
export function RevenueChart<T>({ title, data, xKey, yKey, isLoading, headline }: RevenueChartProps<T>) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {headline ? (
          <CardAction>
            {isLoading ? (
              <Skeleton className="h-7 w-16" />
            ) : (
              <p className="numeric font-heading flex items-baseline gap-0.5 text-xl leading-none font-semibold tracking-[-0.02em] text-foreground">
                {headline.unit ? (
                  <span className="text-[0.65em] font-medium text-muted-foreground">{headline.unit}</span>
                ) : null}
                {headline.value}
              </p>
            )}
          </CardAction>
        ) : null}
      </CardHeader>
      <CardContent className="pl-0">
        {isLoading ? (
          <Skeleton className="h-[280px] w-full" />
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <CartesianGrid
                vertical={false}
                stroke="var(--border)"
                strokeDasharray="0"
              />
              <XAxis
                dataKey={xKey as string}
                stroke="var(--muted-foreground)"
                fontSize={11}
                fontFamily="var(--font-mono)"
                tickLine={false}
                axisLine={false}
                tickMargin={10}
              />
              <YAxis
                stroke="var(--muted-foreground)"
                fontSize={11}
                fontFamily="var(--font-mono)"
                tickLine={false}
                axisLine={false}
                width={52}
                tickFormatter={currency}
              />
              <Tooltip
                cursor={{ fill: "var(--accent)" }}
                formatter={(value) => [`₹${value ?? 0}`, "Revenue"]}
                contentStyle={{
                  backgroundColor: "var(--popover)",
                  color: "var(--popover-foreground)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius-md)",
                  boxShadow: "var(--shadow-overlay)",
                  fontSize: "0.8125rem",
                  padding: "0.5rem 0.75rem",
                }}
                labelStyle={{
                  fontFamily: "var(--font-mono)",
                  fontSize: "0.6875rem",
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "var(--muted-foreground)",
                  marginBottom: "0.25rem",
                }}
              />
              {/* Rounded data-end only, anchored to the baseline. */}
              <Bar
                dataKey={yKey as string}
                fill="var(--chart-primary)"
                radius={[4, 4, 0, 0]}
                maxBarSize={44}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
