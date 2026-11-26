'use client';

import * as React from 'react';
import Image from 'next/image';
import { cn } from 'cn';
import { FileText, UploadCloud, X } from 'lucide-react';
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from '@/components/ui/attachment';

type FileUploadProps = {
  accept?: string;
  disabled?: boolean;
  files: File[];
  id?: string;
  label: string;
  maxFileSize?: number;
  maxFiles?: number;
  multiple?: boolean;
  onFilesChange: (files: File[]) => void;
  required?: boolean;
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function matchesAccept(file: File, accept?: string): boolean {
  if (!accept) return true;
  return accept.split(',').some((pattern) => {
    const value = pattern.trim().toLowerCase();
    if (!value) return false;
    if (value.endsWith('/*')) return file.type.toLowerCase().startsWith(value.slice(0, -1));
    return file.type.toLowerCase() === value;
  });
}

function FilePreview({ file }: { file: File }) {
  const isImage = file.type.startsWith('image/');
  const [previewUrl] = React.useState(() => (isImage ? URL.createObjectURL(file) : null));

  React.useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  if (previewUrl) {
    return <Image alt="" height={40} src={previewUrl} unoptimized width={40} />;
  }

  return <FileText aria-hidden="true" />;
}

export function FileUpload({
  accept,
  disabled = false,
  files,
  id,
  label,
  maxFileSize,
  maxFiles,
  multiple = false,
  onFilesChange,
  required = false,
}: FileUploadProps) {
  const generatedId = React.useId();
  const inputId = id || generatedId;
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = React.useState(false);
  const [error, setError] = React.useState('');
  const limit = multiple ? (maxFiles ?? 3) : 1;

  function addFiles(incoming: File[]) {
    if (disabled || incoming.length === 0) return;
    setError('');

    const next = multiple ? [...files] : [];
    const errors: string[] = [];
    const seen = new Set(next.map((file) => `${file.name}:${file.size}:${file.lastModified}`));

    for (const file of incoming) {
      if (!matchesAccept(file, accept)) {
        errors.push(`${file.name} is not an image or PDF.`);
        continue;
      }

      if (maxFileSize && file.size > maxFileSize) {
        errors.push(`${file.name} is larger than ${formatBytes(maxFileSize)}.`);
        continue;
      }

      const key = `${file.name}:${file.size}:${file.lastModified}`;
      if (seen.has(key)) continue;

      if (next.length >= limit) {
        errors.push(`You can add up to ${limit} ${limit === 1 ? 'file' : 'files'}.`);
        break;
      }

      seen.add(key);
      next.push(file);
    }

    if (errors.length) setError(errors[0]);
    onFilesChange(next);
  }

  function removeFile(index: number) {
    setError('');
    onFilesChange(files.filter((_, fileIndex) => fileIndex !== index));
    if (inputRef.current) inputRef.current.value = '';
  }

  function handleDrop(event: React.DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    addFiles(Array.from(event.dataTransfer.files));
  }

  return (
    <div className="flex min-w-0 flex-col gap-3">
      <label
        aria-disabled={disabled}
        className={cn(
          'group/upload relative flex cursor-pointer flex-col items-center justify-center gap-3 rounded-[1.5rem] border border-dashed border-border bg-background/60 px-5 py-7 text-center transition-colors outline-none',
          'hover:border-primary/60 hover:bg-primary/5 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20',
          dragging && 'border-primary bg-primary/5',
          disabled && 'pointer-events-none opacity-60',
        )}
        htmlFor={inputId}
        onDragEnter={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        tabIndex={disabled ? -1 : 0}
      >
        <span className="flex size-11 items-center justify-center rounded-full border border-primary/25 bg-primary/10 text-primary-strong transition-colors group-hover/upload:border-primary/50">
          <UploadCloud aria-hidden="true" className="size-5" />
        </span>
        <span className="flex flex-col gap-1">
          <span className="font-heading text-lg font-medium leading-tight text-foreground">
            Add photos or a PDF
          </span>
          <span className="text-sm leading-relaxed text-muted-foreground">
            Drag and drop, or click to browse. Up to {limit} {limit === 1 ? 'file' : 'files'}
            {maxFileSize ? `, ${formatBytes(maxFileSize)} each` : ''}.
          </span>
        </span>
        <input
          ref={inputRef}
          accept={accept}
          aria-label={label}
          className="sr-only"
          disabled={disabled}
          id={inputId}
          multiple={multiple}
          onChange={(event) => {
            addFiles(Array.from(event.target.files ?? []));
            event.target.value = '';
          }}
          type="file"
        />
      </label>

      {files.length > 0 ? (
        <AttachmentGroup className="w-full flex-wrap overflow-visible">
          {files.map((file, index) => (
            <Attachment
              className="w-full min-w-0 border-border bg-card/80 text-foreground"
              key={`${file.name}-${file.lastModified}`}
              size="sm"
            >
              <AttachmentMedia variant={file.type.startsWith('image/') ? 'image' : 'icon'}>
                <FilePreview file={file} />
              </AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle className="text-foreground">{file.name}</AttachmentTitle>
                <AttachmentDescription className="text-muted-foreground">
                  {formatBytes(file.size)}
                </AttachmentDescription>
              </AttachmentContent>
              <AttachmentActions>
                <AttachmentAction
                  aria-label={`Remove ${file.name}`}
                  onClick={() => removeFile(index)}
                  type="button"
                >
                  <X aria-hidden="true" />
                </AttachmentAction>
              </AttachmentActions>
            </Attachment>
          ))}
        </AttachmentGroup>
      ) : null}

      {required && files.length === 0 ? (
        <p className="text-sm text-muted-foreground">This field is required.</p>
      ) : null}
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
