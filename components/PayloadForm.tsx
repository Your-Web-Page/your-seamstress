'use client';

import { useState } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Field,
  FieldContent,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { FileUpload } from '@/components/ui/file-upload';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Reveal } from './Reveal';
import { siteCardClass } from './siteStyles';

interface PayloadFormProps {
  form: any;
}

const labelClass = 'break-words font-mono text-xs font-semibold uppercase tracking-[0.12em] text-foreground [overflow-wrap:anywhere]';

export function PayloadForm({ form }: PayloadFormProps) {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [filesByField, setFilesByField] = useState<Record<string, File[]>>({});
  const fields = Array.isArray(form.fields) ? form.fields : [];
  const inputFields = fields.filter((field: any) => field.blockType !== 'message');
  const uploadFields = inputFields.filter((field: any) => field.blockType === 'upload');

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');

    const missingUpload = uploadFields.find(
      (field: any) => field.required && !(filesByField[field.name]?.length),
    );
    if (missingUpload) {
      setError(`${missingUpload.label || missingUpload.name} is required.`);
      return;
    }

    setSubmitting(true);

    const data = new FormData(event.currentTarget);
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
      if (!response.ok) throw new Error('Submission failed');
      setSubmitted(true);
    } catch {
      setError('We could not send your message right now. Please try again or contact us directly.');
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <Reveal className="h-full">
        <Card className={`${siteCardClass} h-full p-0`} role="status">
          <CardHeader className="gap-4 p-6 md:p-8">
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-primary-strong">Message received</p>
            <CardTitle className="break-words font-heading text-3xl font-medium tracking-tight [overflow-wrap:anywhere]">
              Thank you
            </CardTitle>
            <CardDescription className="max-w-[62ch] text-base leading-relaxed text-muted-foreground">
              We aim to reply within one business day.
            </CardDescription>
          </CardHeader>
        </Card>
      </Reveal>
    );
  }

  return (
    <Reveal className="h-full">
      <Card className={`${siteCardClass} h-full p-0`}>
        <form className="grid grid-cols-1 gap-6 p-5 md:grid-cols-2 md:p-8" onSubmit={handleSubmit}>
          <FieldGroup className="col-span-full grid grid-cols-1 gap-5 md:grid-cols-2">
          {inputFields.map((field: any) => {
            const label = field.label || field.name;
            const fieldClass = Number(field.width || 100) > 50 ? 'md:col-span-2' : 'md:col-span-1';
            const id = `form-${field.id || field.name}`;

            if (field.blockType === 'upload') {
              const accept = Array.isArray(field.mimeTypes)
                ? field.mimeTypes.map((mime: any) => mime.mimeType).filter(Boolean).join(',')
                : undefined;

              return (
                <Field className={`min-w-0 ${fieldClass}`} key={field.id || field.name}>
                  <FieldLabel className={labelClass} htmlFor={id}>{label}</FieldLabel>
                  <FileUpload
                    accept={accept}
                    disabled={submitting}
                    files={filesByField[field.name] ?? []}
                    id={id}
                    label={label}
                    maxFileSize={Number(field.maxFileSize) || undefined}
                    maxFiles={Number(field.maxFiles) || undefined}
                    multiple={Boolean(field.multiple)}
                    onFilesChange={(files) => setFilesByField((current) => ({
                      ...current,
                      [field.name]: files,
                    }))}
                    required={Boolean(field.required)}
                  />
                </Field>
              );
            }

            if (field.blockType === 'select') {
              return (
                <Field className={`min-w-0 ${fieldClass}`} key={field.id || field.name}>
                  <FieldLabel className={labelClass} htmlFor={id}>{label}</FieldLabel>
                  <Select name={field.name} required={field.required} defaultValue={field.defaultValue || ''}>
                    <SelectTrigger
                      id={id}
                      className="h-11 w-full rounded-full border border-input bg-background px-4 text-base text-foreground transition-colors hover:border-primary/60 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 data-[state=open]:border-primary"
                    >
                      <SelectValue placeholder={field.placeholder || 'Choose an option'} />
                    </SelectTrigger>
                    <SelectContent
                      position="popper"
                      align="start"
                      sideOffset={8}
                      className="max-h-72 min-w-[var(--radix-select-trigger-width)] rounded-[1.25rem] border border-border bg-popover p-2 text-popover-foreground"
                    >
                      {(field.options || []).map((option: any) => (
                        <SelectItem className="min-h-10 rounded-xl px-3 py-2" key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              );
            }

            if (field.blockType === 'checkbox') {
              return (
                <Field
                  className={`min-w-0 flex-row items-center gap-3 rounded-[1.25rem] border border-border p-4 ${fieldClass}`}
                  key={field.id || field.name}
                  orientation="horizontal"
                >
                  <Checkbox
                    id={id}
                    name={field.name}
                    required={field.required}
                    defaultChecked={field.defaultValue}
                    className="size-5 rounded-md border-input data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground"
                  />
                  <FieldContent>
                    <FieldLabel className={`${labelClass} cursor-pointer leading-relaxed`} htmlFor={id}>
                      {label}
                    </FieldLabel>
                  </FieldContent>
                </Field>
              );
            }

            if (field.blockType === 'textarea') {
              return (
                <Field className={`min-w-0 ${fieldClass}`} key={field.id || field.name}>
                  <FieldLabel className={labelClass} htmlFor={id}>{label}</FieldLabel>
                  <Textarea
                    id={id}
                    name={field.name}
                    required={field.required}
                    defaultValue={field.defaultValue || ''}
                  />
                </Field>
              );
            }

            const inputType: React.HTMLInputTypeAttribute = field.blockType === 'email'
              ? 'email'
              : field.blockType === 'number'
                ? 'number'
                : field.blockType === 'date'
                  ? 'date'
                  : field.blockType === 'time'
                    ? 'time'
                    : 'text';

            return (
              <Field className={`min-w-0 ${fieldClass}`} key={field.id || field.name}>
                <FieldLabel className={labelClass} htmlFor={id}>{label}</FieldLabel>
                <Input
                  id={id}
                  name={field.name}
                  type={inputType}
                  defaultValue={field.defaultValue || ''}
                  required={field.required}
                />
              </Field>
            );
          })}
          </FieldGroup>
          {error ? (
            <Alert className="col-span-full rounded-xl border border-destructive/30 bg-destructive/5 text-destructive" variant="destructive">
              <AlertDescription className="text-sm text-destructive">{error}</AlertDescription>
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
