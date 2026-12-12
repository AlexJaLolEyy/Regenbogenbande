"use client";

import {
  DateField,
  Description,
  FieldError,
  InputGroup,
  Label,
  ListBox,
  SearchField,
  Select,
  TextArea,
  TextField,
  type DateValue,
} from "@heroui/react";
import type { ReactNode } from "react";
import { cn } from "@/src/lib/utils";

/**
 * Form controls for the app, composed from the HeroUI v3 parts:
 * TextField + Label + Input / InputGroup + Description + FieldError.
 * Props follow v3 naming (onChange gets the value, isRequired, isInvalid).
 * Sizing and colour come from the theme tokens in globals.css, not from here.
 */

type FieldShellProps = {
  label?: string;
  description?: ReactNode;
  errorMessage?: ReactNode;
  isRequired?: boolean;
  isInvalid?: boolean;
  className?: string;
};

type TextInputFieldProps = FieldShellProps & {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  type?: string;
  name?: string;
  autoFocus?: boolean;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  maxLength?: number;
  "aria-label"?: string;
  /** Icon or text placed inside the field, before the value. */
  prefix?: ReactNode;
  /** Icon, text or button placed inside the field, after the value. */
  suffix?: ReactNode;
  inputClassName?: string;
};

export function TextInputField({
  label,
  description,
  errorMessage,
  isRequired,
  isInvalid,
  className,
  prefix,
  suffix,
  inputClassName,
  placeholder,
  ...props
}: TextInputFieldProps) {
  return (
    <TextField
      className={cn("w-full", className)}
      isRequired={isRequired}
      isInvalid={isInvalid}
      aria-label={props["aria-label"] ?? (label ? undefined : placeholder)}
      {...props}
    >
      {label ? <Label>{label}</Label> : null}
      <InputGroup>
        {prefix ? <InputGroup.Prefix>{prefix}</InputGroup.Prefix> : null}
        <InputGroup.Input className={inputClassName} placeholder={placeholder} />
        {suffix ? <InputGroup.Suffix>{suffix}</InputGroup.Suffix> : null}
      </InputGroup>
      {description ? <Description>{description}</Description> : null}
      <FieldError>{errorMessage}</FieldError>
    </TextField>
  );
}

type TextAreaFieldProps = FieldShellProps & {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  rows?: number;
  name?: string;
  autoFocus?: boolean;
  maxLength?: number;
  "aria-label"?: string;
  onKeyDown?: React.KeyboardEventHandler<HTMLTextAreaElement>;
  textAreaClassName?: string;
};

export function TextAreaField({
  label,
  description,
  errorMessage,
  isRequired,
  isInvalid,
  className,
  rows = 3,
  placeholder,
  textAreaClassName,
  onKeyDown,
  autoFocus,
  maxLength,
  ...props
}: TextAreaFieldProps) {
  return (
    <TextField
      className={cn("w-full", className)}
      isRequired={isRequired}
      isInvalid={isInvalid}
      aria-label={props["aria-label"] ?? (label ? undefined : placeholder)}
      {...props}
    >
      {label ? <Label>{label}</Label> : null}
      <TextArea
        className={cn("w-full", textAreaClassName)}
        rows={rows}
        placeholder={placeholder}
        onKeyDown={onKeyDown}
        autoFocus={autoFocus}
        maxLength={maxLength}
      />
      {description ? <Description>{description}</Description> : null}
      <FieldError>{errorMessage}</FieldError>
    </TextField>
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder = "Search...",
  "aria-label": ariaLabel = "Search",
  className,
  onFocus,
  onBlur,
  groupClassName,
}: {
  groupClassName?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  "aria-label"?: string;
  className?: string;
  onFocus?: () => void;
  onBlur?: () => void;
}) {
  return (
    <SearchField value={value} onChange={onChange} aria-label={ariaLabel} className={className} onFocus={onFocus} onBlur={onBlur}>
      <SearchField.Group className={groupClassName}>
        <SearchField.SearchIcon />
        <SearchField.Input placeholder={placeholder} />
        <SearchField.ClearButton />
      </SearchField.Group>
    </SearchField>
  );
}

export type SelectOption = {
  id: string;
  /** Plain text: used for typeahead, the collapsed value and as the default row content. */
  label: string;
  /** Optional richer content for the list row and the collapsed value (avatar, badge). */
  content?: ReactNode;
};

type SelectFieldBase = FieldShellProps & {
  options: SelectOption[];
  placeholder?: string;
  "aria-label"?: string;
  /** Icon shown inside the trigger, before the value. */
  icon?: ReactNode;
  triggerClassName?: string;
};

/** Single-choice select. `value` is the option id, or null for nothing picked. */
export function SelectField({
  options,
  value,
  onChange,
  label,
  description,
  errorMessage,
  isRequired,
  isInvalid,
  className,
  placeholder,
  icon,
  triggerClassName,
  ...props
}: SelectFieldBase & { value: string | null; onChange: (value: string | null) => void }) {
  const selected = options.find((o) => o.id === value);
  return (
    <Select
      className={cn("w-full", className)}
      placeholder={placeholder}
      isRequired={isRequired}
      isInvalid={isInvalid}
      aria-label={props["aria-label"] ?? label}
      value={value}
      onChange={(key) => onChange(key === null ? null : String(key))}
    >
      {label ? <Label>{label}</Label> : null}
      <Select.Trigger className={triggerClassName}>
        {icon}
        <Select.Value>{selected?.content ? () => selected.content : undefined}</Select.Value>
        <Select.Indicator />
      </Select.Trigger>
      {description ? <Description>{description}</Description> : null}
      <FieldError>{errorMessage}</FieldError>
      <Select.Popover>
        <ListBox>
          {options.map((o) => (
            <ListBox.Item key={o.id} id={o.id} textValue={o.label}>
              {o.content ?? o.label}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}

/** Multi-choice select. The collapsed value shows one tag per picked option. */
export function MultiSelectField({
  options,
  values,
  onChange,
  label,
  description,
  errorMessage,
  isRequired,
  isInvalid,
  className,
  placeholder,
  icon,
  triggerClassName,
  ...props
}: SelectFieldBase & { values: string[]; onChange: (values: string[]) => void }) {
  return (
    <Select
      className={cn("w-full", className)}
      placeholder={placeholder}
      selectionMode="multiple"
      isRequired={isRequired}
      isInvalid={isInvalid}
      aria-label={props["aria-label"] ?? label}
      value={values}
      onChange={(keys) => onChange(Array.isArray(keys) ? keys.map(String) : [])}
    >
      {label ? <Label>{label}</Label> : null}
      <Select.Trigger className={triggerClassName}>
        {icon}
        <Select.Value>
          {({ isPlaceholder, defaultChildren }) =>
            isPlaceholder ? (
              defaultChildren
            ) : (
              <span className="flex flex-wrap gap-1">
                {values.map((id) => (
                  <span key={id} className="rounded-md border border-border bg-surface px-1.5 py-0.5 text-xs font-medium text-foreground">
                    {options.find((o) => o.id === id)?.label ?? id}
                  </span>
                ))}
              </span>
            )
          }
        </Select.Value>
        <Select.Indicator />
      </Select.Trigger>
      {description ? <Description>{description}</Description> : null}
      <FieldError>{errorMessage}</FieldError>
      <Select.Popover>
        <ListBox selectionMode="multiple">
          {options.map((o) => (
            <ListBox.Item key={o.id} id={o.id} textValue={o.label}>
              {o.content ?? o.label}
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}

export function DateInputField({
  label,
  value,
  onChange,
  isInvalid,
  errorMessage,
  className,
  granularity,
}: FieldShellProps & {
  value: DateValue | null;
  onChange: (value: DateValue | null) => void;
  granularity?: "day" | "hour" | "minute" | "second";
}) {
  return (
    <DateField
      className={cn("w-full", className)}
      value={value}
      onChange={onChange}
      isInvalid={isInvalid}
      aria-label={label}
      granularity={granularity}
    >
      {label ? <Label>{label}</Label> : null}
      <DateField.Group>
        <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
      </DateField.Group>
      <FieldError>{errorMessage}</FieldError>
    </DateField>
  );
}
