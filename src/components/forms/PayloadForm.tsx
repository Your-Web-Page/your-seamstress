'use client';

/**
 * Client-side renderer and submission handler for Payload Form Builder forms.
 * Supports text, email, number, textarea, checkbox, select, date, time, and file upload fields.
 *
 * Validation rules come from `@abdulmalik813/yourweb-core/lib/forms/validation`, the same module the
 * Payload `beforeValidate` hook uses, so the browser and the API agree on what
 * a valid submission is.
 */

import { format } from 'date-fns';
import { CalendarIcon, CheckIcon, ChevronDownIcon } from 'lucide-react';
import { useState } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { FileUpload } from '@/components/ui/file-upload';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Textarea } from '@/components/ui/textarea';
import { Reveal } from '@/components/layout/Reveal';
import {
  formFieldLabel,
  validateFormValues,
  type FormValues,
} from '@abdulmalik813/yourweb-core/lib/forms/validation';

/** Props for the {@link PayloadForm} component. */
interface PayloadFormProps {
  form: any;
}

/** DOM id of a form field's control. */
function fieldControlId(field: any): string {
  return `form-${field.id || field.name}`;
}

/** DOM id of a form field's inline error message. */
function fieldErrorId(field: any): string {
  return `${fieldControlId(field)}-error`;
}

/** Date string format expected by Payload form submissions. */
const DATE_VALUE_FORMAT = 'yyyy-MM-dd';
/** Hour options (1–12) for the time picker. */
const HOURS = Array.from({ length: 12 }, (_, index) => String(index + 1));
/** Five-minute increment options (00–55) for the time picker. */
const MINUTES = Array.from({ length: 12 }, (_, index) => String(index * 5).padStart(2, '0'));
/** Meridiem period options for the time picker. */
const PERIODS = ['AM', 'PM'] as const;

/** Meridiem period ('AM' | 'PM'). */
type TimePeriod = (typeof PERIODS)[number];

/** Parses a `YYYY-MM-DD` string into a local `Date`, or `undefined` if invalid. */
function parseDateValue(value: unknown): Date | undefined {
  const match = String(value ?? '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return undefined;

  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? undefined : date;
}

/** Parses a 12-hour or 24-hour time string into hour, minute, and period parts. */
function parseTimeValue(value: unknown): { hour: string; minute: string; period: TimePeriod } | undefined {
  const match = String(value ?? '').trim().match(/^(\d{1,2}):(\d{2})(?::\d{2})?(?:\s*(AM|PM))?$/i);
  if (!match) return undefined;

  const rawHour = Number(match[1]);
  const minute = match[2];
  if (rawHour > 23 || Number(minute) > 59) return undefined;

  return {
    hour: String(rawHour % 12 || 12),
    minute,
    period: (match[3]?.toUpperCase() as TimePeriod | undefined) ?? (rawHour >= 12 ? 'PM' : 'AM'),
  };
}

/**
 * Formats 12-hour time parts into a 24-hour `HH:mm` string.
 * @param hour - Hour string ('1'–'12').
 * @param minute - Two-digit minute string ('00'–'55').
 * @param period - Meridiem period ('AM' or 'PM').
 */
function formatTimeValue(hour: string, minute: string, period: TimePeriod): string {
  const hour24 = (Number(hour) % 12) + (period === 'PM' ? 12 : 0);
  return `${String(hour24).padStart(2, '0')}:${minute}`;
}

/** Option item for {@link PickerSelect}. */
type PickerOption = { label: string; value: string };

/**
 * A non-modal select. Radix Select hides the rest of the page while open,
 * including the site header, so these use a Popover instead.
 */
function PickerSelect({ ariaDescribedBy, ariaInvalid, ariaLabel, ariaRequired, id, onChange, options, placeholder, value }: {
  ariaDescribedBy?: string;
  ariaInvalid?: boolean;
  ariaLabel: string;
  ariaRequired?: boolean;
  id?: string;
  onChange: (value: string) => void;
  options: PickerOption[];
  placeholder: string;
  value: string;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);

  return (
    <Popover modal={false} open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          role="combobox"
          variant="outline"
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-label={ariaLabel}
          aria-required={ariaRequired || undefined}
          aria-invalid={ariaInvalid || undefined}
          aria-describedby={ariaDescribedBy}
          data-slot="select-trigger"
          className="h-11 w-full justify-between px-4 text-base font-normal md:text-sm"
        >
          <span className={selected ? undefined : 'text-muted-foreground'}>
            {selected?.label || placeholder}
          </span>
          <ChevronDownIcon aria-hidden="true" className="size-4 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="max-h-72 w-[var(--radix-popover-trigger-width)] min-w-0 overflow-y-auto p-1">
        <div role="listbox" aria-label={ariaLabel} className="grid gap-0.5">
          {options.map((option) => {
            const active = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={active}
                className={`flex min-h-10 w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm outline-none hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground ${active ? 'font-medium' : ''}`}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
              >
                <span>{option.label}</span>
                {active ? <CheckIcon aria-hidden="true" className="size-4" /> : null}
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/**
 * Renders a select field using {@link PickerSelect}.
 * @param props - Component props including field config, id, label, and className.
 */
function SelectPickerField({ className, error, field, id, label, onValueChange }: {
  className: string;
  error?: string;
  field: any;
  id: string;
  label: string;
  onValueChange?: () => void;
}) {
  const options: PickerOption[] = Array.isArray(field.options)
    ? field.options
        .filter((option: any) => option && option.value !== undefined)
        .map((option: any) => ({
          label: String(option.label ?? option.value),
          value: String(option.value),
        }))
    : [];
  const initial = String(field.defaultValue ?? '');
  const [value, setValue] = useState(() =>
    options.some((option) => option.value === initial) ? initial : '',
  );

  return (
    <Field className={`min-w-0 ${className}`} data-invalid={error ? 'true' : undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <PickerSelect
        id={id}
        ariaLabel={label}
        ariaRequired={Boolean(field.required)}
        ariaInvalid={Boolean(error)}
        ariaDescribedBy={error ? fieldErrorId(field) : undefined}
        value={value}
        onChange={(next) => {
          setValue(next);
          onValueChange?.();
        }}
        options={options}
        placeholder={field.placeholder || 'Choose an option'}
      />
      <input type="hidden" name={field.name} value={value} />
      {error ? <FieldError id={fieldErrorId(field)}>{error}</FieldError> : null}
    </Field>
  );
}

/**
 * Renders a date picker field using a popover calendar.
 * @param props - Component props including field config, id, label, and className.
 */
function DatePickerField({ className, error, field, id, label, onValueChange }: {
  className: string;
  error?: string;
  field: any;
  id: string;
  label: string;
  onValueChange?: () => void;
}) {
  const [date, setDate] = useState<Date | undefined>(() => parseDateValue(field.defaultValue));
  const [open, setOpen] = useState(false);

  return (
    <Field className={`min-w-0 ${className}`} data-invalid={error ? 'true' : undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Popover modal={false} open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            className="h-11 w-full justify-start gap-2 px-4 text-left font-normal"
            aria-required={field.required || undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? fieldErrorId(field) : undefined}
          >
            <CalendarIcon aria-hidden="true" />
            {date ? (
              <span>{format(date, 'MMM d, yyyy')}</span>
            ) : (
              <span className="text-muted-foreground">{field.placeholder || 'Pick a date'}</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <Calendar
            mode="single"
            selected={date}
            defaultMonth={date}
            onSelect={(nextDate) => {
              setDate(nextDate);
              if (nextDate) setOpen(false);
              onValueChange?.();
            }}
          />
        </PopoverContent>
      </Popover>
      <input type="hidden" name={field.name} value={date ? format(date, DATE_VALUE_FORMAT) : ''} />
      {error ? <FieldError id={fieldErrorId(field)}>{error}</FieldError> : null}
    </Field>
  );
}

/**
 * Renders a time picker field with hour, minute, and AM/PM selectors.
 * @param props - Component props including field config, id, label, and className.
 */
function TimePickerField({ className, error, field, id, label, onValueChange }: {
  className: string;
  error?: string;
  field: any;
  id: string;
  label: string;
  onValueChange?: () => void;
}) {
  const initial = parseTimeValue(field.defaultValue);
  const [hour, setHour] = useState(initial?.hour ?? '');
  const [minute, setMinute] = useState(initial?.minute ?? '');
  const [period, setPeriod] = useState<TimePeriod | ''>(initial?.period ?? '');
  const value = hour && minute && period ? formatTimeValue(hour, minute, period) : '';

  function updateHour(nextHour: string) {
    setHour(nextHour);
    setMinute((current) => current || '00');
    setPeriod((current) => current || 'AM');
    onValueChange?.();
  }

  function updateMinute(nextMinute: string) {
    setMinute(nextMinute);
    setHour((current) => current || '12');
    setPeriod((current) => current || 'AM');
    onValueChange?.();
  }

  function updatePeriod(nextPeriod: TimePeriod) {
    setPeriod(nextPeriod);
    setHour((current) => current || '12');
    setMinute((current) => current || '00');
    onValueChange?.();
  }

  return (
    <Field className={`min-w-0 ${className}`} data-invalid={error ? 'true' : undefined}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_minmax(0,1fr)] items-center gap-2">
        <PickerSelect
          id={id}
          ariaLabel={`${label} hour`}
          ariaRequired={Boolean(field.required)}
          ariaInvalid={Boolean(error)}
          ariaDescribedBy={error ? fieldErrorId(field) : undefined}
          value={hour}
          onChange={updateHour}
          options={HOURS.map((option) => ({ label: option, value: option }))}
          placeholder="HH"
        />
        <span aria-hidden="true" className="text-muted-foreground">:</span>
        <PickerSelect
          ariaLabel={`${label} minute`}
          value={minute}
          onChange={updateMinute}
          options={MINUTES.map((option) => ({ label: option, value: option }))}
          placeholder="MM"
        />
        <PickerSelect
          ariaLabel={`${label} AM or PM`}
          value={period}
          onChange={(nextPeriod) => updatePeriod(nextPeriod as TimePeriod)}
          options={PERIODS.map((option) => ({ label: option, value: option }))}
          placeholder="AM/PM"
        />
      </div>
      <input type="hidden" name={field.name} value={value} />
      {error ? <FieldError id={fieldErrorId(field)}>{error}</FieldError> : null}
    </Field>
  );
}

/** Client-side renderer and submission handler for Payload Form Builder forms. */
export function PayloadForm({ form }: PayloadFormProps) {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [filesByField, setFilesByField] = useState<Record<string, File[]>>({});
  const fields = Array.isArray(form.fields) ? form.fields : [];
  const inputFields = fields.filter((field: any) => field.blockType !== 'message');
  const uploadFields = inputFields.filter((field: any) => field.blockType === 'upload');

  /** Drops a field's inline error as soon as the visitor edits that field. */
  function clearFieldError(name: string) {
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    const data = new FormData(event.currentTarget);
    const values: FormValues = {};
    for (const field of inputFields) {
      if (!field?.name) continue;
      if (field.blockType === 'upload') {
        values[field.name] = filesByField[field.name] ?? [];
      } else if (field.blockType === 'checkbox') {
        values[field.name] = data.getAll(field.name).length > 0;
      } else {
        values[field.name] = String(data.get(field.name) || '');
      }
    }

    const nextErrors = validateFormValues(inputFields, values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const firstInvalid = inputFields.find((field: any) => nextErrors[field.name]);
      if (firstInvalid) document.getElementById(fieldControlId(firstInvalid))?.focus();
      return;
    }
    setErrors({});

    setSubmitting(true);

    const submissionData = inputFields
      .filter((field: any) => field.blockType !== 'upload')
      .map((field: any) => ({
        field: field.name,
        value: field.blockType === 'checkbox'
          ? data.getAll(field.name).length > 0
          : String(data.get(field.name) || ''),
      }));
    const body = new FormData();
    body.append('_payload', JSON.stringify({ form: form.id, submissionData }));
    for (const field of uploadFields) {
      for (const file of filesByField[field.name] ?? []) {
        body.append(field.name, file);
      }
    }

    try {
      const response = await fetch('/api/form-submissions', {
        method: 'POST',
        body,
      });
      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        const messages = Array.isArray(payload?.errors)
          ? payload.errors
              .map((entry: any) => entry?.message)
              .filter((message: unknown): message is string => typeof message === 'string' && message.length > 0)
              .join(' ')
          : '';
        throw new Error(messages || 'Submission failed');
      }
      setSubmitted(true);
    } catch (cause) {
      setError(
        cause instanceof Error && cause.message !== 'Submission failed'
          ? cause.message
          : 'We could not send your message right now. Please try again or contact us directly.',
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <Reveal className="h-full">
        <Card className="h-full gap-0 py-0" role="status">
          <CardHeader className="gap-4 p-6 md:p-8">
            <p className="font-mono text-label font-semibold uppercase tracking-[0.08em] text-primary-strong">Message received</p>
            <CardTitle className="break-words [overflow-wrap:anywhere]">
              Thank you
            </CardTitle>
            <CardDescription className="text-base leading-relaxed">
              We aim to reply within one business day.
            </CardDescription>
          </CardHeader>
        </Card>
      </Reveal>
    );
  }

  return (
    <Reveal className="h-full">
      <Card className="h-full gap-0 py-0">
        <form className="grid grid-cols-1 gap-6 p-5 md:grid-cols-2 md:p-8" noValidate onSubmit={handleSubmit}>
          <FieldGroup className="col-span-full grid grid-cols-1 gap-5 md:grid-cols-2">
          {inputFields.map((field: any) => {
            const label = formFieldLabel(field);
            const fieldClass = Number(field.width || 100) > 50 ? 'md:col-span-2' : 'md:col-span-1';
            const id = fieldControlId(field);
            const error = errors[field.name];
            const errorId = error ? fieldErrorId(field) : undefined;

            if (field.blockType === 'upload') {
              const accept = Array.isArray(field.mimeTypes) && field.mimeTypes.length > 0
                ? field.mimeTypes.map((mime: any) => mime.mimeType).filter(Boolean).join(',')
                : undefined;

              return (
                <Field
                  className={`min-w-0 ${fieldClass}`}
                  data-invalid={error ? 'true' : undefined}
                  key={field.id || field.name}
                >
                  <FieldLabel htmlFor={id}>{label}</FieldLabel>
                  <FileUpload
                    accept={accept}
                    disabled={submitting}
                    files={filesByField[field.name] ?? []}
                    id={id}
                    label={label}
                    maxFileSize={Number(field.maxFileSize) || undefined}
                    maxFiles={Number(field.maxFiles) || undefined}
                    multiple={Boolean(field.multiple)}
                    onFilesChange={(files) => {
                      setFilesByField((current) => ({
                        ...current,
                        [field.name]: files,
                      }));
                      clearFieldError(field.name);
                    }}
                    required={Boolean(field.required)}
                    title={field.dropzoneTitle || undefined}
                  />
                  {error ? <FieldError id={errorId}>{error}</FieldError> : null}
                </Field>
              );
            }

            if (field.blockType === 'select') {
              return (
                <SelectPickerField
                  key={field.id || field.name}
                  className={fieldClass}
                  error={error}
                  field={field}
                  id={id}
                  label={label}
                  onValueChange={() => clearFieldError(field.name)}
                />
              );
            }

            if (field.blockType === 'checkbox') {
              return (
                <Field
                  className={`min-w-0 ${fieldClass}`}
                  data-invalid={error ? 'true' : undefined}
                  key={field.id || field.name}
                  orientation="horizontal"
                >
                  <Checkbox
                    id={id}
                    name={field.name}
                    required={field.required}
                    defaultChecked={field.defaultValue}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={errorId}
                    onCheckedChange={() => clearFieldError(field.name)}
                  />
                  <FieldContent>
                    <FieldLabel className="cursor-pointer" htmlFor={id}>
                      {label}
                    </FieldLabel>
                    {error ? <FieldError id={errorId}>{error}</FieldError> : null}
                  </FieldContent>
                </Field>
              );
            }

            if (field.blockType === 'textarea') {
              return (
                <Field
                  className={`min-w-0 ${fieldClass}`}
                  data-invalid={error ? 'true' : undefined}
                  key={field.id || field.name}
                >
                  <FieldLabel htmlFor={id}>{label}</FieldLabel>
                  <Textarea
                    id={id}
                    name={field.name}
                    required={field.required}
                    defaultValue={field.defaultValue || ''}
                    aria-invalid={error ? true : undefined}
                    aria-describedby={errorId}
                    onChange={() => clearFieldError(field.name)}
                  />
                  {error ? <FieldError id={errorId}>{error}</FieldError> : null}
                </Field>
              );
            }

            if (field.blockType === 'date') {
              return (
                <DatePickerField
                  key={field.id || field.name}
                  className={fieldClass}
                  error={error}
                  field={field}
                  id={id}
                  label={label}
                  onValueChange={() => clearFieldError(field.name)}
                />
              );
            }

            if (field.blockType === 'time') {
              return (
                <TimePickerField
                  key={field.id || field.name}
                  className={fieldClass}
                  error={error}
                  field={field}
                  id={id}
                  label={label}
                  onValueChange={() => clearFieldError(field.name)}
                />
              );
            }

            const inputType: React.HTMLInputTypeAttribute = field.blockType === 'email'
              ? 'email'
              : field.blockType === 'number'
                ? 'number'
                : 'text';

            return (
              <Field
                className={`min-w-0 ${fieldClass}`}
                data-invalid={error ? 'true' : undefined}
                key={field.id || field.name}
              >
                <FieldLabel htmlFor={id}>{label}</FieldLabel>
                <Input
                  id={id}
                  name={field.name}
                  type={inputType}
                  defaultValue={field.defaultValue || ''}
                  required={field.required}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={errorId}
                  onChange={() => clearFieldError(field.name)}
                />
                {error ? <FieldError id={errorId}>{error}</FieldError> : null}
              </Field>
            );
          })}
          </FieldGroup>
          {error ? (
            <Alert className="col-span-full" variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}
          <Button
            className="col-span-full w-full sm:w-fit"
            size="lg"
            type="submit"
            disabled={submitting}
          >
            {submitting ? 'Sending…' : form.submitButtonLabel || 'Submit'}
          </Button>
        </form>
      </Card>
    </Reveal>
  );
}
