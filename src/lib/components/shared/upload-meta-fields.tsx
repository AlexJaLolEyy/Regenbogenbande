"use client"
import { getAllCategories, getAllSelectableParticipants, getAllUsers } from "@/src/lib/actions/data-fetching";
import { DateInputField, MultiSelectField, SelectField, TextAreaField } from "@/src/lib/components/ui/form-fields";
import { UserAvatar } from "@/src/lib/components/ui/user-avatar";
import type { Category, User, VideoUploadForm } from "@/src/lib/types/types";
import { fromDate, getLocalTimeZone } from "@internationalized/date";
import { format } from "date-fns";
import { Label } from "@heroui/react";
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
    <div className="flex flex-col gap-1">
      <Label>{label}</Label>
      <div className="flex h-10 items-center gap-3 rounded-md border border-border bg-default px-3">
        {isPending ? (
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-theme-accent border-t-transparent" />
        ) : session?.user ? (
          <>
            <UserAvatar src={session.user.image || undefined} size="sm" className="h-6 w-6 rounded-full border border-border" />
            <span className="truncate text-body font-medium text-foreground">{session.user.name}</span>
          </>
        ) : (
          <span className="text-body italic text-muted-foreground">Not logged in</span>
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
        <DateInputField
          label={verb.endsWith(" on") ? verb : `${verb} on`}
          granularity="day"
          isInvalid={isInvalid}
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
            className="flex h-12 items-center gap-1.5 rounded-md border border-border px-3 text-xs font-medium text-muted-foreground transition-colors hover:bg-default hover:text-foreground"
          >
            <RotateCcw size={14} /> Reset
          </button>
        )}
        <button
          type="button"
          onClick={() => setEditing(false)}
          className="h-12 rounded-md px-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Done
        </button>
      </div>
    );
  }

  const label = verb.endsWith(" on") ? verb : `${verb} on`;
  return (
    <div className="flex flex-col gap-1">
      <Label>{label}</Label>
      <div className="flex h-10 items-center justify-between gap-2 rounded-md border border-border bg-default px-3 text-body">
        <span className={value ? "text-foreground" : "text-muted-foreground"}>
          {value ? format(value, "d MMM yyyy") : "Pick a date (optional)"}
          {isAuto && source && <span className="text-muted-foreground"> · {source}</span>}
        </span>
        <button
          type="button"
          onClick={() => setEditing(true)}
          aria-label="Edit date"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-background hover:text-foreground"
        >
          <Pencil size={14} />
        </button>
      </div>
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
    <div className="flex flex-col gap-4">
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

      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
      <Controller
        name="categoryId"
        control={control}
        rules={{ required: true }}
        render={({ field }) => (
          <div className="flex flex-col gap-1">
            <Label>
              Category <span className="text-danger">*</span>
            </Label>
            <SelectField
              aria-label="Category"
              placeholder="Select category"
              isRequired
              isInvalid={!!errors.categoryId}
              options={categories.map((c) => ({
                id: c.id,
                label: c.name,
                content: (
                  <span className="flex items-center gap-2">
                    {c.iconUrl && <UserAvatar src={c.iconUrl} alt="" className="h-5 w-5" />}
                    {c.name}
                  </span>
                ),
              }))}
              value={field.value || null}
              onChange={(id) => field.onChange(id ?? "")}
            />
            {errors.categoryId && <p className="text-xs text-danger">Category is required</p>}
          </div>
        )}
      />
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
      <Controller
        name="description"
        control={control}
        render={({ field }) => (
          <TextAreaField
            label="Description"
            placeholder={props.descriptionPlaceholder}
            rows={4}
            value={field.value ?? ""}
            onChange={field.onChange}
            name={field.name}
          />
        )}
      />

      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2">
        <UploadedByField session={session} isPending={isSessionPending} />
        <Controller
          name="participants"
          control={control}
          rules={{ required: true }}
          render={({ field }) => (
            <MultiSelectField
              label="Participants"
              placeholder={props.participantsPlaceholder}
              isRequired
              isInvalid={!!errors.participants}
              errorMessage="Pick at least one participant"
              options={participants.map((p) => ({
                id: p.id,
                label: p.username,
                content: (
                  <span className="flex w-full items-center gap-2">
                    <UserAvatar size="sm" src={p.profilePicture || undefined} className={p.status === "INVITED" ? "bg-warning/20" : ""} />
                    <span>{p.username}</span>
                    {p.status === "INVITED" && <span className="ml-auto text-caption font-medium text-warning">Pending</span>}
                  </span>
                ),
              }))}
              values={participantIds(field.value)}
              onChange={(ids) => field.onChange(participants.filter((p) => ids.includes(p.id)))}
            />
          )}
        />      </div>

    </div>
  );
}
