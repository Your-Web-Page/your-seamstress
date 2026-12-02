'use client';

/** Module for file upload (components/ui/file-upload.tsx). */

import * as React from 'react';
import Image from 'next/image';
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

/** FileUploadProps type. */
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
  title?: string;
};

/** formatBytes. */
function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * matchesAccept.
 * @param file - The file parameter.
 * @param accept - The accept parameter.
 */
function matchesAccept(file: File, accept?: string): boolean {
  if (!accept) return true;
  return accept.split(',').some((pattern) => {
    const value = pattern.trim().toLowerCase();
    if (!value) return false;
    if (value.endsWith('/*')) return file.type.toLowerCase().startsWith(value.slice(0, -1));
    return file.type.toLowerCase() === value;
  });
}

/** FilePreview. */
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

/** FileUpload. */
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
  title,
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
        errors.push(`${file.name} is not an accepted file type.`);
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
        className="upload-dropzone"
        data-dragging={dragging}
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
        <span className="upload-dropzone-icon">
          <UploadCloud aria-hidden="true" />
        </span>
        <span className="upload-dropzone-copy">
          <span className="upload-dropzone-title">{title || 'Add images, videos, PDFs, embroidery files or any file'}</span>
          <span className="upload-dropzone-hint">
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
              className="w-full min-w-0"
              key={`${file.name}-${file.lastModified}`}
              size="sm"
            >
              <AttachmentMedia variant={file.type.startsWith('image/') ? 'image' : 'icon'}>
                <FilePreview file={file} />
              </AttachmentMedia>
              <AttachmentContent>
                <AttachmentTitle>{file.name}</AttachmentTitle>
                <AttachmentDescription>{formatBytes(file.size)}</AttachmentDescription>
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
