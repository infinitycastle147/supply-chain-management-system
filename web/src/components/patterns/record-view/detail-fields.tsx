import type { ReactNode } from "react";
import { formatLabel, formatValue } from "@/components/patterns/record-view/format";
import type { RecordField } from "@/components/patterns/record-view/record-view";

interface DetailFieldsProps<T extends object> {
  data: T;
  fields?: RecordField<T>[];
  excludeKeys?: string[];
}

// The same label/value definition-list RecordView renders inside its own
// Card chrome, factored out for contexts that already have a container —
// chiefly OrderDetailDialog, which supplies its own Dialog header. Keeps
// WManager/Supplier/DeliveryMan order-detail dialogs visually identical to
// every RecordView elsewhere in the app instead of inventing a second style.
export function DetailFields<T extends object>({
  data,
  fields,
  excludeKeys = ["password"],
}: DetailFieldsProps<T>) {
  const rows = fields
    ? fields.map((field) => ({
        key: field.key,
        label: field.label ?? formatLabel(field.key),
        value: field.format ? field.format(data[field.key], data) : formatValue(data[field.key]),
      }))
    : Object.entries(data)
        .filter(([key]) => !excludeKeys.includes(key))
        .map(([key, value]) => ({ key, label: formatLabel(key), value: formatValue(value) }));

  return (
    <dl className="divide-y divide-border">
      {rows.map((row) => (
        <div
          key={row.key}
          className="grid grid-cols-[minmax(7rem,32%)_1fr] items-baseline gap-4 py-2.5"
        >
          <dt className="field-label text-muted-foreground">{row.label}</dt>
          <dd className="numeric text-[0.8125rem] break-words text-foreground">
            {row.value as ReactNode}
          </dd>
        </div>
      ))}
    </dl>
  );
}
