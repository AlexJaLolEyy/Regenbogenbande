"use client";

import { useSession } from "@/src/lib/auth-client";
import { isGuest } from "@/src/lib/auth-utils-shared";
import { DateRange, DEFAULT_FILTERS, FilterState, SortOption } from "@/src/lib/types/filters";
import { Button } from "@heroui/react";
import { SearchInput, SelectField } from "@/src/lib/components/ui/form-fields";
import { Drawer, useOverlayState } from "@heroui/react";
import { DURATION, EASE, LAYOUT } from "@/src/lib/motion";
import { cn } from "@/src/lib/utils";
import { AnimatePresence, motion } from "motion/react";
import { Calendar, Eye, Filter, ListFilter, RotateCcw, SlidersHorizontal, Users, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

const SORT_OPTIONS: SortOption[] = ["newest", "oldest", "popular", "random"];
const DATE_OPTIONS: DateRange[] = ["all", "this-week", "last-30-days", "this-year", "2024", "2023", "2022", "2021", "2020", "2019", "2018"];

const label = (option: string) =>
    option.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

/** One control height across the bar (search, selects, toggle buttons). */
const CONTROL = "h-10 items-center gap-2";

type Chip = { key: string; label: string; onClear: () => void };

/**
 * Horizontal filter block shown above every media list:
 * search, sort, category, person, timeframe, unseen toggle, reset.
 * On small screens the filters move into a bottom drawer.
 */
export const FilterBar = ({
    contentType,
    filters,
    onFiltersChange,
    categories,
    people = [],
    boxed = false,
}: {
    contentType: "video" | "picture" | "quote";
    filters: FilterState;
    onFiltersChange: (filters: FilterState) => void;
    categories: { id: string; name: string; iconUrl?: string | null }[];
    people?: { id: string; name: string }[];
    /** Wrap the filters in a card (test on the video list). */
    boxed?: boolean;
}) => {
    const [localSearch, setLocalSearch] = useState(filters.search);
    const [prevSearch, setPrevSearch] = useState(filters.search);
    const [searchFocused, setSearchFocused] = useState(false);
    const { isOpen, open: onOpen, setOpen: onOpenChange } = useOverlayState();

    if (filters.search !== prevSearch) {
        setLocalSearch(filters.search);
        setPrevSearch(filters.search);
    }

    useEffect(() => {
        if (localSearch === filters.search) return;
        const timer = setTimeout(() => onFiltersChange({ ...filters, search: localSearch }), 750);
        return () => clearTimeout(timer);
    }, [localSearch, onFiltersChange, filters]);

    const { data: session, isPending } = useSession();
    const showUnseen = !isPending && !isGuest(session);
    const showCategory = contentType !== "quote";

    const chips = useMemo((): Chip[] => {
        const list: Chip[] = [];
        if (filters.sort !== DEFAULT_FILTERS.sort) {
            list.push({
                key: "sort",
                label: label(filters.sort),
                onClear: () => onFiltersChange({ ...filters, sort: DEFAULT_FILTERS.sort }),
            });
        }
        if (filters.categoryId) {
            const name = categories.find((c) => c.id === filters.categoryId)?.name ?? "Category";
            list.push({
                key: "category",
                label: name,
                onClear: () => onFiltersChange({ ...filters, categoryId: null }),
            });
        }
        if (filters.participantId) {
            const name = people.find((p) => p.id === filters.participantId)?.name ?? "Person";
            list.push({
                key: "person",
                label: name,
                onClear: () => onFiltersChange({ ...filters, participantId: null }),
            });
        }
        if (filters.dateRange !== DEFAULT_FILTERS.dateRange) {
            list.push({
                key: "date",
                label: label(filters.dateRange),
                onClear: () => onFiltersChange({ ...filters, dateRange: DEFAULT_FILTERS.dateRange }),
            });
        }
        if (filters.unseenOnly) {
            list.push({
                key: "unseen",
                label: "Unseen only",
                onClear: () => onFiltersChange({ ...filters, unseenOnly: false }),
            });
        }
        return list;
    }, [categories, filters, onFiltersChange, people]);

    const activeCount = chips.length;
    const isDirty = activeCount > 0 || filters.search !== DEFAULT_FILTERS.search;
    const reset = () => onFiltersChange({ ...DEFAULT_FILTERS });

    const controls = (className: { sort: string; category: string; person: string; date: string }) => (
        <>
            <SelectField
                aria-label="Sort by"
                value={filters.sort}
                onChange={(sort) => sort && onFiltersChange({ ...filters, sort: sort as SortOption })}
                className={className.sort}
                triggerClassName={CONTROL}
                icon={<ListFilter size={14} className="shrink-0 text-faint" />}
                options={SORT_OPTIONS.map((o) => ({ id: o, label: label(o) }))}
            />

            {showCategory && (
                <SelectField
                    aria-label="Category"
                    placeholder="All categories"
                    value={filters.categoryId}
                    onChange={(id) => onFiltersChange({ ...filters, categoryId: id === "all" ? null : id })}
                    className={className.category}
                    triggerClassName={CONTROL}
                    icon={<Filter size={14} className="shrink-0 text-faint" />}
                    options={[
                        { id: "all", label: "All categories" },
                        ...categories.map((category) => ({
                            id: category.id,
                            label: category.name,
                            content: (
                                <span className="flex items-center gap-2">
                                    {category.iconUrl && (
                                        <span className="relative h-4 w-4 opacity-70">
                                            <Image src={category.iconUrl} alt="" fill className="object-contain" />
                                        </span>
                                    )}
                                    {category.name}
                                </span>
                            ),
                        })),
                    ]}
                />
            )}

            {people.length > 0 && (
                <SelectField
                    aria-label="Person"
                    placeholder="Everyone"
                    value={filters.participantId}
                    onChange={(id) => onFiltersChange({ ...filters, participantId: id === "all" ? null : id })}
                    className={className.person}
                    triggerClassName={CONTROL}
                    icon={<Users size={14} className="shrink-0 text-faint" />}
                    options={[{ id: "all", label: "Everyone" }, ...people.map((person) => ({ id: person.id, label: person.name }))]}
                />
            )}

            <SelectField
                aria-label="Timeframe"
                placeholder="Timeframe"
                value={filters.dateRange}
                onChange={(dateRange) => dateRange && onFiltersChange({ ...filters, dateRange: dateRange as DateRange })}
                className={className.date}
                triggerClassName={CONTROL}
                icon={<Calendar size={14} className="shrink-0 text-faint" />}
                options={DATE_OPTIONS.map((o) => ({ id: o, label: label(o) }))}
            />

            {showUnseen && (
                <button
                    type="button"
                    aria-pressed={filters.unseenOnly}
                    onClick={() => onFiltersChange({ ...filters, unseenOnly: !filters.unseenOnly })}
                    className={`flex h-10 items-center gap-2 rounded-md border px-3 text-sm transition-colors ${
                        filters.unseenOnly
                            ? "border-transparent bg-primary text-primary-foreground"
                            : "border-border text-muted-foreground hover:bg-default hover:text-foreground"
                    }`}
                >
                    <Eye size={14} />
                    Unseen only
                </button>
            )}
        </>
    );

    return (
        <motion.div layout transition={LAYOUT} className={cn("flex shrink-0 flex-col", boxed && "rounded-lg border border-border bg-card p-3")}>
            <div className="flex flex-wrap items-center gap-2">
                <div
                    className={cn(
                        "relative transition-[width] duration-150",
                        searchFocused ? "w-72 max-sm:w-full max-sm:flex-1" : "w-56 max-sm:w-full max-sm:flex-1 max-sm:min-w-48"
                    )}
                >
                    <SearchInput
                        className="w-full"
                        groupClassName="h-10"
                        value={localSearch}
                        onChange={setLocalSearch}
                        onFocus={() => setSearchFocused(true)}
                        onBlur={() => setSearchFocused(false)}
                    />
                </div>

                <div className="contents max-sm:hidden">
                    {controls({ sort: "w-40", category: "w-48", person: "w-44", date: "w-44" })}
                </div>

                <button
                    type="button"
                    onClick={onOpen}
                    className="relative flex h-10 items-center justify-center gap-2 rounded-md border border-border px-3 text-sm text-muted-foreground transition-colors hover:bg-default hover:text-foreground sm:hidden"
                >
                    <SlidersHorizontal size={14} />
                    Filters
                    {activeCount > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-soft px-1 text-caption font-semibold text-foreground">
                            {activeCount}
                        </span>
                    )}
                </button>
            </div>

            <AnimatePresence initial={false}>
                {chips.length > 0 && (
                    <motion.div
                        key="chips"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: DURATION.base, ease: EASE }}
                        className="overflow-hidden"
                    >
                        <div className="flex flex-wrap items-center gap-2 pt-3">
                            <AnimatePresence initial={false} mode="popLayout">
                                {chips.map((chip) => (
                                    <FilterChip key={chip.key} label={chip.label} onClear={chip.onClear} />
                                ))}
                            </AnimatePresence>
                            <button
                                type="button"
                                onClick={reset}
                                className="inline-flex h-8 items-center gap-1.5 rounded-full px-2 text-xs text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 outline-theme-accent"
                            >
                                <RotateCcw size={12} aria-hidden />
                                Clear all
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <Drawer.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
                <Drawer.Content placement="bottom">
                    <Drawer.Dialog>
                        <Drawer.Header>
                            <Drawer.Heading>Filters</Drawer.Heading>
                        </Drawer.Header>
                        <Drawer.Body className="flex flex-col gap-3">
                            {controls({ sort: "w-full", category: "w-full", person: "w-full", date: "w-full" })}
                        </Drawer.Body>
                        <Drawer.Footer>
                            <Button variant="ghost" onPress={reset} isDisabled={!isDirty}>{<RotateCcw size={14} />}
                                Reset
                            </Button>
                            <Button slot="close" variant="primary">
                                Show results
                            </Button>
                        </Drawer.Footer>
                    </Drawer.Dialog>
                </Drawer.Content>
            </Drawer.Backdrop>
        </motion.div>
    );
};

function FilterChip({ label, onClear }: { label: string; onClear: () => void }) {
    return (
        <motion.button
            type="button"
            layout
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: DURATION.fast }}
            onClick={onClear}
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border bg-default px-3 text-xs text-foreground hover:bg-elevated"
        >
            {label}
            <X size={12} className="text-muted-foreground" aria-hidden />
            <span className="sr-only">Remove filter</span>
        </motion.button>
    );
}