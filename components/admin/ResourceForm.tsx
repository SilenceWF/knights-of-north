"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import Link from "next/link";
import { ImageUpload } from "./ImageUpload";
import { KeyValueField } from "./KeyValueField";
import { createRecord, updateRecord, deleteRecord } from "@/app/(admin)/admin/actions";
import type { Field, Resource } from "@/lib/admin/resources";

type Row = Record<string, unknown>;

/* Generic form renderer, driven by the resource registry. */

export function ResourceForm({
  resource,
  record,
  relationOptions,
}: {
  resource: Resource;
  record?: Row;
  relationOptions: Record<string, { value: string; label: string }[]>;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const isEdit = Boolean(record);
  const id = record?.id !== undefined ? String(record.id) : undefined;

  const onSubmit = (formData: FormData) => {
    setError(null);
    startTransition(async () => {
      const result =
        isEdit && id
          ? await updateRecord(resource.key, id, formData)
          : await createRecord(resource.key, formData);

      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.push(resource.singleton ? "/admin" : `/admin/${resource.key}`);
      router.refresh();
    });
  };

  const onDelete = () => {
    if (!id) return;
    setError(null);
    startTransition(async () => {
      const result = await deleteRecord(resource.key, id);
      if (!result.ok) {
        setError(result.error);
        setConfirmingDelete(false);
        return;
      }
      router.push(`/admin/${resource.key}`);
      router.refresh();
    });
  };

  return (
    <form action={onSubmit} className="max-w-4xl">
      <div className="grid gap-5 sm:grid-cols-2">
        {resource.fields.map((field) => {
          // A manual primary key is set once and never edited: changing it
          // would orphan every row that references it.
          if (field.name === "id" && isEdit) {
            return (
              <div key={field.name} className={field.wide ? "sm:col-span-2" : ""}>
                <label className="label-micro mb-2 block text-lilac/75">{field.label}</label>
                <p className="glass glass-edge rounded-xl px-4 py-3.5 font-mono text-sm text-lilac/70">
                  {String(record?.[field.name] ?? "")}
                </p>
                <p className="mt-1.5 text-xs text-lilac/70">
                  Identifiers can&apos;t be changed after creation.
                </p>
              </div>
            );
          }

          return (
            <FieldInput
              key={field.name}
              field={field}
              value={record?.[field.name]}
              options={relationOptions[field.name]}
            />
          );
        })}
      </div>

      {error && (
        <p role="alert" className="mt-6 rounded-lg bg-live/12 px-4 py-3 text-sm text-live">
          {error}
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-orchid/12 pt-6">
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-gradient-to-r from-ember to-flare px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-void transition-all hover:brightness-110 disabled:opacity-50"
        >
          {pending ? "Saving…" : isEdit ? "Save changes" : `Create ${resource.label.toLowerCase()}`}
        </button>

        {!resource.singleton && (
          <Link
            href={`/admin/${resource.key}`}
            className="rounded-full px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-lilac/75 transition-colors hover:text-frost"
          >
            Cancel
          </Link>
        )}

        {isEdit && !resource.singleton && (
          <div className="ml-auto">
            {confirmingDelete ? (
              <div className="flex items-center gap-2">
                <span className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-lilac/75">
                  Sure?
                </span>
                <button
                  type="button"
                  onClick={onDelete}
                  disabled={pending}
                  className="rounded-full bg-live px-4 py-2 font-mono text-[0.625rem] font-bold uppercase tracking-[0.14em] text-white-warm disabled:opacity-50"
                >
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(false)}
                  className="rounded-full px-3 py-2 font-mono text-[0.625rem] uppercase tracking-[0.14em] text-lilac/75 hover:text-frost"
                >
                  Keep
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingDelete(true)}
                className="rounded-full px-4 py-2 font-mono text-[0.625rem] font-bold uppercase tracking-[0.14em] text-live/80 transition-colors hover:text-live"
              >
                Delete
              </button>
            )}
          </div>
        )}
      </div>
    </form>
  );
}

/* ── One field ───────────────────────────────────────────────────── */

function FieldInput({
  field,
  value,
  options,
}: {
  field: Field;
  value: unknown;
  options?: { value: string; label: string }[];
}) {
  const wide = field.wide ? "sm:col-span-2" : "";
  const base =
    "glass glass-edge w-full rounded-xl px-4 py-3.5 text-sm text-frost placeholder:text-lilac/70 focus:outline-none focus-visible:ring-1 focus-visible:ring-ember";

  const labelEl = (
    <label htmlFor={field.name} className="label-micro mb-2 block text-lilac/75">
      {field.label}
      {field.required && <span className="ml-1 text-ember">*</span>}
    </label>
  );
  const helpEl = field.help ? <p className="mt-1.5 text-xs text-lilac/70">{field.help}</p> : null;

  if (field.type === "image") {
    return (
      <div className={wide}>
        <ImageUpload
          name={field.name}
          label={field.label}
          defaultValue={value as string | null}
          help={field.help}
        />
      </div>
    );
  }

  if (field.type === "kv-list") {
    return (
      <div className={wide}>
        <KeyValueField
          name={field.name}
          label={field.label}
          valueKey={field.kvValueKey ?? "value"}
          defaultValue={(value as { label: string }[]) ?? []}
          help={field.help}
        />
      </div>
    );
  }

  if (field.type === "string-list") {
    const lines = Array.isArray(value) ? (value as string[]).join("\n") : "";
    return (
      <div className={wide}>
        {labelEl}
        <textarea
          id={field.name}
          name={field.name}
          rows={5}
          defaultValue={lines}
          className={`${base} resize-y font-mono text-xs leading-relaxed`}
        />
        <p className="mt-1.5 text-xs text-lilac/70">{field.help ?? "One item per line."}</p>
      </div>
    );
  }

  if (field.type === "boolean") {
    const checked = value === undefined ? Boolean(field.defaultValue) : Boolean(value);
    return (
      <div className={wide}>
        <label className="glass glass-edge flex cursor-pointer items-center gap-3 rounded-xl px-4 py-3.5">
          <input
            type="checkbox"
            name={field.name}
            defaultChecked={checked}
            className="h-4 w-4 accent-[#ff5f0f]"
          />
          <span className="text-sm text-frost">{field.label}</span>
        </label>
        {helpEl}
      </div>
    );
  }

  if (field.type === "select") {
    const list = options ?? field.options ?? [];
    return (
      <div className={wide}>
        {labelEl}
        <select
          id={field.name}
          name={field.name}
          defaultValue={(value as string) ?? field.options?.[0]?.value ?? ""}
          required={field.required}
          className={`${base} appearance-none`}
        >
          <option value="">— select —</option>
          {list.map((o) => (
            <option key={o.value} value={o.value} className="bg-crypt">
              {o.label}
            </option>
          ))}
        </select>
        {helpEl}
      </div>
    );
  }

  if (field.type === "textarea") {
    return (
      <div className={wide}>
        {labelEl}
        <textarea
          id={field.name}
          name={field.name}
          rows={5}
          defaultValue={(value as string) ?? ""}
          required={field.required}
          placeholder={field.placeholder}
          className={`${base} resize-y leading-relaxed`}
        />
        {helpEl}
      </div>
    );
  }

  if (field.type === "color") {
    const hex = (value as string) ?? (field.defaultValue as string) ?? "#9059ff";
    return (
      <div className={wide}>
        {labelEl}
        <div className="glass glass-edge flex items-center gap-3 rounded-xl px-3 py-2.5">
          <input
            type="color"
            defaultValue={hex}
            onChange={(e) => {
              const text = document.getElementById(`${field.name}-text`) as HTMLInputElement | null;
              if (text) text.value = e.target.value;
            }}
            className="h-9 w-12 cursor-pointer rounded border-0 bg-transparent p-0"
            aria-label={`${field.label} swatch`}
          />
          <input
            id={`${field.name}-text`}
            name={field.name}
            defaultValue={hex}
            className="min-w-0 flex-1 bg-transparent font-mono text-sm text-frost focus:outline-none"
          />
        </div>
        {helpEl}
      </div>
    );
  }

  /* datetime-local wants "YYYY-MM-DDTHH:mm". The stored value is a full
     UTC ISO string, so slice rather than reformat — going through the
     Date constructor would shift it into the browser's zone. */
  let inputValue = (value as string) ?? "";
  let inputType = "text";
  if (field.type === "datetime") {
    inputType = "datetime-local";
    inputValue = inputValue ? inputValue.slice(0, 16) : "";
  } else if (field.type === "date") {
    inputType = "date";
    inputValue = inputValue ? inputValue.slice(0, 10) : "";
  } else if (field.type === "number") {
    inputType = "number";
    inputValue = value === null || value === undefined ? "" : String(value);
  }

  return (
    <div className={wide}>
      {labelEl}
      <input
        id={field.name}
        name={field.name}
        type={inputType}
        defaultValue={inputValue}
        required={field.required}
        placeholder={field.placeholder}
        className={base}
      />
      {helpEl}
    </div>
  );
}
