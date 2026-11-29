'use client';

/** Module for content filters (components/filters/ContentFilters.tsx). */

import { Button } from '@/components/ui/button';

/** ContentFiltersProps interface. */
interface ContentFiltersProps<T extends string> {
  options: T[];
  value: T;
  label: string;
  onChange: (value: T) => void;
  getLabel?: (option: T) => string;
}

/** Filter button bar for selecting a single active category or tag option. */
export function ContentFilters<T extends string>({
  options,
  value,
  label,
  onChange,
  getLabel,
}: ContentFiltersProps<T>) {
  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
      {options.map((option) => {
        const selected = value === option;
        return (
          <Button
            key={option}
            type="button"
            variant={selected ? 'default' : 'outline'}
            size="sm"
            aria-pressed={selected}
            onClick={() => onChange(option)}
          >
            {getLabel ? getLabel(option) : option}
          </Button>
        );
      })}
    </div>
  );
}
