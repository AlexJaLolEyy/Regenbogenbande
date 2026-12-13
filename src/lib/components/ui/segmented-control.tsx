"use client";

import { Tabs } from "@heroui/react";
import { cn } from "@/src/lib/utils";
import { asRoute } from "@/src/lib/routes";
import { useRouter } from "next/navigation";

export interface SegmentedItem {
    key: string;
    label: React.ReactNode;
    /** Link variant: selecting the item navigates to this href. */
    href?: string;
}

interface SegmentedControlProps {
    items: SegmentedItem[];
    value: string;
    onChange?: (key: string) => void;
    "aria-label"?: string;
    className?: string;
}

/**
 * The app's one switch for tabs and range pickers: HeroUI v3 Tabs
 * (list, tab, sliding indicator), controlled by `value`.
 */
export function SegmentedControl({ items, value, onChange, className, ...rest }: SegmentedControlProps) {
    const router = useRouter();

    return (
        <Tabs
            selectedKey={value}
            className={cn("w-fit max-w-full min-w-0", className)}
            onSelectionChange={(key) => {
                const next = String(key);
                const item = items.find((i) => i.key === next);
                if (item?.href) router.push(asRoute(item.href));
                else onChange?.(next);
            }}
        >
            <Tabs.ListContainer>
                <Tabs.List aria-label={rest["aria-label"]}>
                    {items.map((item) => (
                        <Tabs.Tab key={item.key} id={item.key} className="w-auto shrink-0 whitespace-nowrap px-3">
                            {item.label}
                            <Tabs.Indicator />
                        </Tabs.Tab>
                    ))}
                </Tabs.List>
            </Tabs.ListContainer>
            {/* Empty panels keep each tab's aria-controls pointing at a real element; the content lives outside Tabs. */}
            {items.map((item) => (
                <Tabs.Panel key={item.key} id={item.key} className="hidden">{null}</Tabs.Panel>
            ))}
        </Tabs>
    );
}
