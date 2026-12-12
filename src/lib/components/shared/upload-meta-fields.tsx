"use client"
import { getAllCategories, getAllSelectableParticipants, getAllUsers } from "@/src/lib/actions/data-fetching";
import { FIELD_SELECT, FIELD_TEXTAREA } from "@/src/lib/components/ui/form-kit";
import { UserAvatar } from "@/src/lib/components/ui/user-avatar";
import type { Category, User, VideoUploadForm } from "@/src/lib/types/types";
import { Chip, DateInput, Select, SelectItem, Textarea } from "@/src/lib/heroui";
import { fromDate, getLocalTimeZone } from "@internationalized/date";
import { format } from "date-fns";
import { Pencil, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { Control, Controller, FieldErrors } from "react-hook-form";

/** The subset of fields shared by video and picture forms (and their edit counterparts). */
export type MetaForm = Pick<VideoUploadForm, "title" | "description" | "participants" | "categoryId" | "createdAt">;

/** `allUsers`: edit pages list every user so existing participants always resolve. */
export function useMetaOptions({ allUsers = false }: { allUsers?: boolean } = {}) {
  const [participants, setParticipants] = useState<User[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  useEffect(() => {
    (allUsers ? getAllUsers() : getAllSelectableParticipants()).then(setParticipants);
    getAllCategories().then(setCategories);
  }, [allUsers]);
  return { participants, categories };
}

/** Participants may be stored as User objects or (legacy) ids / a comma separated string. */
function participantIds(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((v) => (typeof v === "string" ? v : (v as User).id));
  if (typeof value === "string") return value.split(",").filter(Boolean);
  return [];
}

type SessionLike = { user?: { name: string; image?: string | null } | null } | null | undefined;

export function UploadedByField({ session, isPending, label = "Uploaded by" }: { session: SessionLike; isPending?: boolean; label?: string }) {
  return (
    <div className="space-y-1.5">
      <span className="text-sm font-medium text-muted-foreground">{label}</span>
      <div className="flex h-12 items-center gap-3 rounded-xl border border-border bg-default px-3">
        {isPending ? (
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-theme-accent border-t-transparent" />
        ) : session?.user ? (
          <>
            <UserAvatar src={session.user.image || undefined} size="sm" className="h-7 w-7 rounded-full border border-border" />
            <span className="truncate text-sm font-medium text-foreground">{session.user.name}</span>
          </>
        ) : (
          <span className="text-sm italic text-muted-foreground">Not logged in</span>
        )}
      </div>
    </div>
  );
}

type DateFieldProps = {
  value: Date | undefined;
  onChange: (date: Date) => void;
  /** Detected value used by "Reset". */
  autoDate?: Date | null;
  /** Noun in front of the date, e.g. "Recorded" or "Taken". */
  verb: string;
  /** Where the auto date came from, e.g. "from file". */
  source?: string;
  isInvalid?: boolean;
};

/** Plain-text date with an in-place edit toggle (replaces checkbox + disabled input). */
export function MetaDateField({ value, onChange, autoDate, verb, source = "from file", isInvalid }: DateFieldProps) {
  const [editing, setEditing] = useState(false);
  const isAuto = !!autoDate && !!value && autoDate.getTime() === value.getTime();

  if (editing) {
    return (
      <div className="flex items-end gap-2">
        <DateInput
          label={`${verb} on`}
          variant="bordered"
          labelPlacement="outside"
          isInvalid={isInvalid}
          classNames={{
            inputWrapper: "bg-default border-border h-12 hover:border-foreground/30 focus-within:border-theme-accent!",
            label: "text-sm font-medium text-muted-foreground",
          }}
          value={value ? fromDate(value, getLocalTimeZone()) : null}
          onChange={(date) => onChange(date ? date.toDate(getLocalTimeZone()) : new Date())}
        />
        {autoDate && (
          <button
            type="button"
            onClick={() => {
              onChange(autoDate);
              setEditing(false);
            }}
            className="flex h-12 items-center gap-1.5 rounded-xl border border-border px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-default hover:text-foreground"
          >
            <RotateCcw size={14} /> Reset
          </button>
        )}
        <button
          type="button"
          onClick={() => setEditing(false)}
          className="h-12 rounded-xl px-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Done
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <span>
        {verb}{" "}
        <span className="font-medium text-foreground">{value ? format(value, "d MMM yyyy") : "no date"}</span>
        {isAuto && source && <> · {source}</>}
      </span>
      <button
        type="button"
        onClick={() => setEditing(true)}
        aria-label="Edit date"
        className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-default hover:text-foreground"
      >
        <Pencil size={14} />
      </button>
    </div>
  );
}

type Props<T extends MetaForm> = {
  control: Control<T>;
  errors: FieldErrors<T>;
  session: SessionLike;
  isSessionPending?: boolean;
  categories: Category[];
  participants: User[];
  titlePlaceholder: string;
  descriptionPlaceholder: string;
  participantsPlaceholder: string;
  dateVerb: string;
  dateSource?: string;
  autoDate?: Date | null;
};

/** Shared metadata block: heading title, category, description, uploader + participants, date. */
export function UploadMetaFields<T extends MetaForm>(props: Props<T>) {
  const { session, isSessionPending, categories, participants } = props;
  const control = props.control as unknown as Control<MetaForm>;
  const errors = props.errors as unknown as FieldErrors<MetaForm>;

  return (
    <div className="flex flex-1 flex-col gap-5">
      <Controller
        name="title"
        control={control}
        rules={{ required: true }}
        render={({ field }) => (
          <div>
            <input
              {...field}
              aria-label="Title"
              placeholder={props.titlePlaceholder}
              className="h-12 w-full border-0 border-b border-transparent bg-transparent text-2xl font-semibold tracking-tight text-foreground outline-none transition-colors duration-150 placeholder:text-faint focus:border-border focus-visible:outline-2 focus-visible:outline-theme-accent focus-visible:outline-offset-2"
            />
            {errors.title && <p className="mt-1 text-xs text-danger">Title is required</p>}
          </div>
        )}
      />

      <Controller
        name="categoryId"
        control={control}
        rules={{ required: true }}
        render={({ field }) => (
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-muted-foreground">
              Category <span className="text-danger">*</span>
            </span>
            <Select
            aria-label="Category"
            variant="bordered"
            placeholder="Select category"
            isRequired
            isInvalid={!!errors.categoryId}
            errorMessage="Category is required"
            classNames={{
              ...FIELD_SELECT,
              trigger: `${FIELD_SELECT.trigger} h-11 min-h-11`,
            }}
            items={categories}
            selectedKeys={field.value ? [field.value] : []}
            onSelectionChange={(keys) => field.onChange(Array.from(keys)[0] ?? "")}
            renderValue={(items) =>
              items.map((item) => {
                const category = categories.find((c) => c.id === item.key);
                return (
                  <div key={item.key} className="flex items-center gap-2">
                    {category?.iconUrl && <UserAvatar src={category.iconUrl} className="h-5 w-5" />}
                    <span>{item.textValue}</span>
                  </div>
                );
              })
            }
          >
            {(category) => (
              <SelectItem
                key={category.id}
                textValue={category.name}
                startContent={category.iconUrl ? <UserAvatar src={category.iconUrl} alt="" className="h-5 w-5" /> : undefined}
              >
                {category.name}
              </SelectItem>
            )}
          </Select>
            {errors.categoryId && <p className="text-xs text-danger">Category is required</p>}
          </div>
        )}
      />
      <Controller
        name="description"
        control={control}
        render={({ field }) => (
          <Textarea
            {...field}
            label="Description"
            variant="bordered"
            labelPlacement="outside"
            placeholder={props.descriptionPlaceholder}
            minRows={4}
            classNames={FIELD_TEXTAREA}
          />
        )}
      />

      <div className="grid grid-cols-1 items-end gap-4 md:grid-cols-2">
        <UploadedByField session={session} isPending={isSessionPending} />
        <Controller
          name="participants"
          control={control}
          rules={{ required: true }}
          render={({ field }) => (
            <Select
              label="Participants"
              variant="bordered"
              labelPlacement="outside"
              placeholder={props.participantsPlaceholder}
              selectionMode="multiple"
              isRequired
              isInvalid={!!errors.participants}
              errorMessage="Pick at least one participant"
              classNames={FIELD_SELECT}
              items={participants}
              isMultiline
              selectedKeys={new Set(participantIds(field.value))}
              onSelectionChange={(keys) => {
                const ids = keys === "all" ? participants.map((p) => p.id) : (Array.from(keys) as string[]);
                field.onChange(participants.filter((p) => ids.includes(p.id)));
              }}
              renderValue={(items) => (
                <div className="flex flex-wrap gap-1 py-1">
                  {items.map((item) => (
                    <Chip key={item.key} size="sm" variant="flat" className="border border-border bg-default text-xs font-medium text-foreground">
                      {item.textValue}
                    </Chip>
                  ))}
                </div>
              )}
            >
              {(participant) => (
                <SelectItem key={participant.id} textValue={participant.username}>
                  <div className="flex items-center gap-2">
                    <UserAvatar size="sm" src={participant.profilePicture || undefined} className={participant.status === "INVITED" ? "bg-warning/20" : ""} />
                    <span className="font-normal">{participant.username}</span>
                    {participant.status === "INVITED" && (
                      <Chip size="sm" variant="flat" color="warning" className="ml-auto h-5 text-[11px] font-medium">Pending</Chip>
                    )}
                  </div>
                </SelectItem>
              )}
            </Select>
          )}
        />      </div>

      <div className="mt-auto border-t border-divider pt-4">
        <Controller
          name="createdAt"
          control={control}
          rules={{ required: true }}
          render={({ field }) => (
            <MetaDateField
              value={field.value}
              onChange={field.onChange}
              autoDate={props.autoDate}
              verb={props.dateVerb}
              source={props.dateSource}
              isInvalid={!!errors.createdAt}
            />
          )}
        />
      </div>
    </div>
  );
}
