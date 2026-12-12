"use client";

import { useSession } from "@/src/lib/auth-client";
import { isGuest } from "@/src/lib/auth-utils-shared";
import { DateRange, DEFAULT_FILTERS, FilterState, SortOption } from "@/src/lib/types/filters";
import { Button, Select, SelectItem } from "@/src/lib/heroui";
import { Drawer, useOverlayState } from "@heroui/react";
import { DURATION, LAYOUT } from "@/src/lib/motion";
import { cn } from "@/src/lib/utils";
import { AnimatePresence, motion } from "motion/react";
import { Calendar, Eye, Filter, ListFilter, RotateCcw, Search, SlidersHorizontal, Users, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

const SORT_OPTIONS: SortOption[] = ["newest", "oldest", "popular", "random"];
const DATE_OPTIONS: DateRange[] = ["all", "this-week", "last-30-days", "this-year", "2024", "2023", "2022", "2021", "2020", "2019", "2018"];

const label = (option: string) =>
    option.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

const selectClassNames = {
    trigger: "bg-default border border-border hover:border-foreground/20 h-10 min-h-10 rounded-xl shadow-none data-[focus=true]:border-theme-accent",
    value: "text-foreground text-sm",
};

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
}: {
    contentType: "video" | "picture" | "quote";
    filters: FilterState;
    onFiltersChange: (filters: FilterState) => void;
    categories: { id: string; name: string; iconUrl?: string | null }[];
    people?: { id: string; name: string }[];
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
            <Select
                aria-label="Sort by"
                selectedKeys={new Set([filters.sort])}
                onSelectionChange={(keys) => {
                    const sort = Array.from(keys)[0] as SortOption | undefined;
                    if (sort) onFiltersChange({ ...filters, sort });
                }}
                classNames={selectClassNames}
                className={className.sort}
                startContent={<ListFilter size={14} className="text-faint" />}
                disallowEmptySelection
            >
                {SORT_OPTIONS.map((s) => (
                    <SelectItem key={s} textValue={label(s)}>{label(s)}</SelectItem>
                ))}
            </Select>

            {showCategory && (
                <Select
                    aria-label="Category"
                    placeholder="All categories"
                    selectedKeys={filters.categoryId ? new Set([filters.categoryId]) : new Set()}
                    onSelectionChange={(keys) => {
                        const id = Array.from(keys)[0] as string | undefined;
                        onFiltersChange({ ...filters, categoryId: id === "all" ? null : id || null });
                    }}
                    classNames={selectClassNames}
                    className={className.category}
                    startContent={<Filter size={14} className="text-faint" />}
                >
                    {[
                        <SelectItem key="all" textValue="All categories">All categories</SelectItem>,
                        ...categories.map((category) => (
                            <SelectItem key={category.id} textValue={category.name}>
                                <div className="flex items-center gap-2">
                                    {category.iconUrl && (
                                        <div className="relative h-4 w-4 opacity-70">
                                            <Image src={category.iconUrl} alt={category.name} fill className="object-contain" />
                                        </div>
                                    )}
                                    {category.name}
                                </div>
                            </SelectItem>
                        )),
                    ]}
                </Select>
            )}

            {people.length > 0 && (
                <Select
                    aria-label="Person"
                    placeholder="Everyone"
                    selectedKeys={filters.participantId ? new Set([filters.participantId]) : new Set()}
                    onSelectionChange={(keys) => {
                        const id = Array.from(keys)[0] as string | undefined;
                        onFiltersChange({ ...filters, participantId: id === "all" ? null : id || null });
                    }}
                    classNames={selectClassNames}
                    className={className.person}
                    startContent={<Users size={14} className="text-faint" />}
                >
                    {[
                        <SelectItem key="all" textValue="Everyone">Everyone</SelectItem>,
                        ...people.map((person) => (
                            <SelectItem key={person.id} textValue={person.name}>{person.name}</SelectItem>
                        )),
                    ]}
                </Select>
            )}

            <Select
                aria-label="Timeframe"
                placeholder="Timeframe"
                selectedKeys={new Set([filters.dateRange])}
                onSelectionChange={(keys) => {
                    const dateRange = Array.from(keys)[0] as DateRange | undefined;
                    if (dateRange) onFiltersChange({ ...filters, dateRange });
                }}
                classNames={selectClassNames}
                className={className.date}
                startContent={<Calendar size={14} className="text-faint" />}
                disallowEmptySelection
            >
                {DATE_OPTIONS.map((d) => (
                    <SelectItem key={d} textValue={label(d)}>{label(d)}</SelectItem>
                ))}
            </Select>

            {showUnseen && (
                <button
                    type="button"
                    aria-pressed={filters.unseenOnly}
                    onClick={() => onFiltersChange({ ...filters, unseenOnly: !filters.unseenOnly })}
                    className={`flex h-10 items-center gap-2 rounded-xl border px-3 text-sm transition-colors ${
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
        <motion.div layout transition={LAYOUT} className="flex shrink-0 flex-col gap-3">
            <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card/70 p-3 shadow-sm backdrop-blur-md">
                <div
                    className={cn(
                        "relative transition-[width] duration-150",
                        searchFocused ? "w-72 max-sm:w-full max-sm:flex-1" : "w-56 max-sm:w-full max-sm:flex-1 max-sm:min-w-48"
                    )}
                >
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
                    <input
                        type="text"
                        placeholder="Search..."
                        aria-label="Search"
                        className="h-10 w-full rounded-xl border border-border bg-default pl-10 pr-4 text-sm text-foreground transition-colors placeholder:text-faint focus:border-theme-accent focus:outline-none focus-visible:outline-2 focus-visible:outline-theme-accent"
                        value={localSearch}
                        onChange={(e) => setLocalSearch(e.target.value)}
                        onFocus={() => setSearchFocused(true)}
                        onBlur={() => setSearchFocused(false)}
                    />
                </div>

                <div className="contents max-sm:hidden">
                    {controls({ sort: "w-40", category: "w-48", person: "w-44", date: "w-44" })}
                    {isDirty && (
                        <button
                            type="button"
                            onClick={reset}
                            className="flex h-10 items-center gap-2 rounded-xl border border-border px-3 text-sm text-muted-foreground transition-colors hover:bg-default hover:text-foreground focus-visible:outline-2 outline-theme-accent"
                        >
                            <RotateCcw size={14} />
                            Reset
                        </button>
                    )}
                </div>

                <button
                    type="button"
                    onClick={onOpen}
                    className="relative flex h-10 items-center justify-center gap-2 rounded-xl border border-border px-3 text-sm text-muted-foreground transition-colors hover:bg-default hover:text-foreground sm:hidden"
                >
                    <SlidersHorizontal size={14} />
                    Filters
                    {activeCount > 0 && (
                        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-soft px-1 text-[11px] font-semibold text-foreground">
                            {activeCount}
                        </span>
                    )}
                </button>
            </div>

            <AnimatePresence initial={false}>
                {chips.length > 0 && (
                    <motion.div
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: DURATION.fast }}
                        className="flex flex-wrap items-center gap-2"
                    >
                        <AnimatePresence initial={false} mode="popLayout">
                            {chips.map((chip) => (
                                <FilterChip key={chip.key} label={chip.label} onClear={chip.onClear} />
                            ))}
                        </AnimatePresence>
                    </motion.div>
                )}
            </AnimatePresence>

            <Drawer.Backdrop isOpen={isOpen} onOpenChange={onOpenChange}>
                <Drawer.Content placement="bottom">
                    <Drawer.Dialog>
                        <Drawer.Header>
                            <Drawer.Heading>Filters</Drawer.Heading>
                        </Drawer.Header>
                        <Drawer.Body className="gap-3">
                            {controls({ sort: "w-full", category: "w-full", person: "w-full", date: "w-full" })}
                        </Drawer.Body>
                        <Drawer.Footer>
                            <Button variant="light" onPress={reset} isDisabled={!isDirty} startContent={<RotateCcw size={14} />}>
                                Reset
                            </Button>
                            <Button color="primary" slot="close">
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