"use client";

import { Skeleton, Table as HTable, cn } from "@heroui/react";
import type { SortDescriptor } from "@react-types/shared";
import type { ComponentProps, ReactNode } from "react";

export type { SortDescriptor };

type TableProps = ComponentProps<typeof HTable> & {
  removeWrapper?: boolean;
  sortDescriptor?: SortDescriptor;
  onSortChange?: (descriptor: SortDescriptor) => void;
};

export function Table({
  children,
  className,
  removeWrapper: _rw,
  sortDescriptor,
  onSortChange,
  ...props
}: TableProps) {
  return (
    <HTable className={cn(className)} {...props}>
      <HTable.ScrollContainer>
        <HTable.Content sortDescriptor={sortDescriptor} onSortChange={onSortChange}>
          {children}
        </HTable.Content>
      </HTable.ScrollContainer>
    </HTable>
  );
}

export const TableHeader = HTable.Header;
export function TableBody<T extends object>({
  isLoading,
  emptyContent,
  items,
  children,
  ...props
}: ComponentProps<typeof HTable.Body<T>> & {
  isLoading?: boolean;
  emptyContent?: ReactNode;
  items?: Iterable<T>;
}) {
  if (isLoading) {
    return (
      <tbody className="block w-full p-6">
        <tr>
          <td>
            <Skeleton className="h-24 w-full rounded-xl" />
          </td>
        </tr>
      </tbody>
    );
  }

  const list = items ? [...items] : [];
  if (list.length === 0 && emptyContent) {
    return (
      <tbody className="block w-full">
        <tr>
          <td colSpan={99}>{emptyContent}</td>
        </tr>
      </tbody>
    );
  }

  return (
    <HTable.Body items={list} {...props}>
      {children as (item: T) => ReactNode}
    </HTable.Body>
  );
}

export function TableColumn({
  align: _align,
  allowsSorting: _sort,
  ...props
}: ComponentProps<typeof HTable.Column> & { align?: string; allowsSorting?: boolean }) {
  return <HTable.Column {...props} />;
}
export const TableRow = HTable.Row;
export const TableCell = HTable.Cell;