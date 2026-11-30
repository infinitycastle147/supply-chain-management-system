import type { ReactNode } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

interface OrderTypeTabsProps {
  tabs: { value: string; label: string; content: ReactNode }[];
  defaultValue?: string;
}

// WManager and Supplier both deal with two order types per status bucket
// (supply orders + return-supply-orders) — this is the thin structural
// wrapper each status page reaches for instead of hand-rolling Tabs/
// TabsContent markup per page.
export function OrderTypeTabs({ tabs, defaultValue }: OrderTypeTabsProps) {
  return (
    <Tabs defaultValue={defaultValue ?? tabs[0]?.value} className="mb-4">
      <TabsList>
        {tabs.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value}>
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((tab) => (
        <TabsContent key={tab.value} value={tab.value}>
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
