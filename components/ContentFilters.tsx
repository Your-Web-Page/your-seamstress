'use client';

import { Button } from '@/components/ui/button';

interface ContentFiltersProps<T extends string> {
  options: T[];
  value: T;
  label: string;
  onChange: (value: T) => void;
}

export function ContentFilters<T extends string>({
  options,
  value,
  label,
  onChange,
}: ContentFiltersProps<T>) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map((option) => {
        const selected = value === option;
        return (
          <Button
            key={option}
            type="button"
            variant="outline"
            size="sm"
            aria-pressed={selected}
            onClick={() => onChange(option)}
          >
            {option}
          </Button>
        );
      })}
    </div>
  );
}
