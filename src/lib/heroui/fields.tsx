"use client";

import {
  DateField,
  FieldError,
  Input as HInput,
  Label,
  ProgressBar,
  TextArea,
  TextField,
  cn,
} from "@heroui/react";
import type { DateValue } from "@internationalized/date";
import type { ComponentProps, ReactNode } from "react";

type ClassNames = Record<string, string | undefined>;

type V2InputProps = {
  label?: string;
  classNames?: ClassNames;
  errorMessage?: ReactNode;
  variant?: string;
  labelPlacement?: string;
  isClearable?: boolean;
  onClear?: () => void;
  onValueChange?: (value: string) => void;
  value?: string;
  defaultValue?: string;
  startContent?: ReactNode;
  endContent?: ReactNode;
  description?: ReactNode;
  isRequired?: boolean;
  isInvalid?: boolean;
  isReadOnly?: boolean;
  readOnly?: boolean;
};

export function Input({
  label,
  classNames,
  isInvalid,
  errorMessage,
  className,
  variant: _variant,
  labelPlacement: _lp,
  isClearable,
  onClear,
  onValueChange,
  value,
  defaultValue,
  startContent,
  endContent,
  description,
  isRequired,
  isReadOnly,
  readOnly,
  ...props
}: V2InputProps & Omit<ComponentProps<typeof HInput>, "value" | "defaultValue" | "variant">) {
  return (
    <TextField
      isInvalid={isInvalid}
      isRequired={isRequired}
      className={cn("flex flex-col gap-1.5", className)}
      value={value}
      defaultValue={defaultValue}
      onChange={(v) => onValueChange?.(String(v))}
    >
      {label ? <Label className={classNames?.label}>{label}</Label> : null}
      <div className={cn("relative flex items-center", classNames?.inputWrapper)}>
        {startContent}
        <HInput className={cn("flex-1", classNames?.input)} readOnly={isReadOnly ?? readOnly} {...props} />
        {isClearable && value ? (
          <button type="button" className="absolute right-2 text-muted-foreground" onClick={onClear} aria-label="Clear">
            ×
          </button>
        ) : null}
        {endContent}
      </div>
      {description ? <p className="text-xs text-muted-foreground">{description}</p> : null}
      {isInvalid && errorMessage ? <FieldError>{errorMessage}</FieldError> : null}
    </TextField>
  );
}

export function Textarea({
  label,
  classNames,
  minRows,
  onValueChange,
  value,
  variant,
  maxRows: _maxRows,
  labelPlacement: _lp,
  ...props
}: Omit<ComponentProps<typeof TextArea>, "variant"> & {
  label?: string;
  classNames?: ClassNames;
  minRows?: number;
  onValueChange?: (value: string) => void;
  value?: string;
  variant?: string;
  maxRows?: number;
  labelPlacement?: string;
}) {
  void variant;
  void _maxRows;
  void _lp;
  return (
    <TextField className="flex flex-col gap-1.5" value={value} onChange={(v) => onValueChange?.(String(v))}>
      {label ? <Label className={classNames?.label}>{label}</Label> : null}
      <TextArea
        className={cn(classNames?.inputWrapper, classNames?.input)}
        rows={minRows}
        {...props}
      />
    </TextField>
  );
}

export function DateInput({
  label,
  classNames,
  value,
  onChange,
  isInvalid,
  variant: _variant,
  labelPlacement: _lp,
  ...props
}: {
  label?: string;
  classNames?: ClassNames;
  value?: DateValue | null;
  onChange?: (value: DateValue | null) => void;
  isInvalid?: boolean;
  variant?: string;
  labelPlacement?: string;
}) {
  return (
    <DateField
      isInvalid={isInvalid}
      value={value}
      onChange={onChange}
      className="flex flex-col gap-1.5"
      {...props}
    >
      {label ? <Label className={classNames?.label}>{label}</Label> : null}
      <DateField.Group className={classNames?.inputWrapper}>
        <DateField.InputContainer>
          {/* @ts-expect-error v3 DateField.Input typing requires segment children */}
          <DateField.Input className={classNames?.input} />
        </DateField.InputContainer>
      </DateField.Group>
    </DateField>
  );
}

export function Progress({
  classNames,
  ...props
}: ComponentProps<typeof ProgressBar> & {
  classNames?: { base?: string; indicator?: string; track?: string };
}) {
  return (
    <ProgressBar className={classNames?.base} {...props}>
      <ProgressBar.Track className={classNames?.track}>
        <ProgressBar.Fill className={classNames?.indicator} />
      </ProgressBar.Track>
    </ProgressBar>
  );
}