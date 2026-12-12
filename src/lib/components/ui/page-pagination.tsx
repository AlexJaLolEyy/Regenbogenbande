"use client";

import { Pagination } from "@heroui/react";

/** Page numbers to show: first, last and the neighbours of the current page, with `null` for gaps. */
function pageWindow(total: number, page: number): (number | null)[] {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
    const pages = new Set([1, total, page - 1, page, page + 1]);
    const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
    const out: (number | null)[] = [];
    sorted.forEach((p, i) => {
        if (i > 0 && p - sorted[i - 1] > 1) out.push(null);
        out.push(p);
    });
    return out;
}

/** HeroUI v3 pagination for a controlled page number. Renders nothing for a single page. */
export function PagePagination({
    total,
    page,
    onChange,
    className,
}: {
    total: number;
    page: number;
    onChange: (page: number) => void;
    className?: string;
}) {
    if (total <= 1) return null;
    return (
        <Pagination className={className} aria-label="Pagination">
            <Pagination.Content>
                <Pagination.Item>
                    <Pagination.Previous isDisabled={page <= 1} onPress={() => onChange(page - 1)}>
                        <Pagination.PreviousIcon />
                        <span>Previous</span>
                    </Pagination.Previous>
                </Pagination.Item>
                {pageWindow(total, page).map((p, i) =>
                    p === null ? (
                        <Pagination.Item key={`gap-${i}`}>
                            <Pagination.Ellipsis />
                        </Pagination.Item>
                    ) : (
                        <Pagination.Item key={p}>
                            <Pagination.Link isActive={p === page} onPress={() => onChange(p)}>
                                {p}
                            </Pagination.Link>
                        </Pagination.Item>
                    )
                )}
                <Pagination.Item>
                    <Pagination.Next isDisabled={page >= total} onPress={() => onChange(page + 1)}>
                        <span>Next</span>
                        <Pagination.NextIcon />
                    </Pagination.Next>
                </Pagination.Item>
            </Pagination.Content>
        </Pagination>
    );
}
