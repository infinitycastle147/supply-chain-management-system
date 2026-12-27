import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/patterns/error-state";
import { formatLabel, formatValue } from "@/components/patterns/record-view/format";

export interface RecordField<T> {
  key: keyof T & string;
  label?: string;
  format?: (value: T[keyof T], record: T) => ReactNode;
}

interface RecordViewProps<T extends object> {
  title: ReactNode;
  description?: ReactNode;
  data: T | null | undefined;
  isLoading?: boolean;
  isError?: boolean;
  errorMessage?: string;
  onRetry?: () => void;
  /** Explicit field list for a typed view; omit to fall back to auto-rendering every key. */
  fields?: RecordField<T>[];
  /** Keys to skip when falling back to auto-rendering (default: password). */
  excludeKeys?: string[];
  actions?: ReactNode;
}

// Generalizes the reflection-based label/value rendering that IMS_Admin's
// EmployeeProfile.jsx, ProductPage.jsx, ViewOrder.jsx, and ViewWarehouse.jsx
// each duplicated almost verbatim, plus their role-conditional action-button
// footer.
export function RecordView<T extends object>({
  title,
  description,
  data,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  fields,
  excludeKeys = ["password"],
  actions,
}: RecordViewProps<T>) {
  return (
    <Card className="w-full max-w-xl">
      <CardHeader className="border-b pb-4">
        <CardTitle>{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="space-y-2 px-(--card-spacing)">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-7 w-full" />
            ))}
          </div>
        ) : isError ? (
          <div className="px-(--card-spacing)">
            <ErrorState message={errorMessage} onRetry={onRetry} />
          </div>
        ) : !data ? null : (
          // A definition list, not a stack of divs: the label wears the
          // manifest's mono-caps chrome and the value carries the weight,
          // so a record reads label-first the way a waybill does.
          <dl className="divide-y divide-border">
            {(fields
              ? fields.map((field) => ({
                  key: field.key,
                  label: field.label ?? formatLabel(field.key),
                  value: field.format
                    ? field.format(data[field.key], data)
                    : formatValue(data[field.key]),
                }))
              : Object.entries(data)
                  .filter(([key]) => !excludeKeys.includes(key))
                  .map(([key, value]) => ({
                    key,
                    label: formatLabel(key),
                    value: formatValue(value),
                  }))
            ).map((row) => (
              <div
                key={row.key}
                className="grid grid-cols-[minmax(7rem,32%)_1fr] items-baseline gap-4 px-(--card-spacing) py-2.5"
              >
                <dt className="field-label text-muted-foreground">{row.label}</dt>
                <dd className="numeric text-[0.8125rem] break-words text-foreground">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </CardContent>
      {actions ? (
        <CardFooter className="flex flex-wrap gap-2 border-t pt-4">{actions}</CardFooter>
      ) : null}
    </Card>
  );
}
