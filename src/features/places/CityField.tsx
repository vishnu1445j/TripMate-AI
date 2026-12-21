import { useQuery } from '@tanstack/react-query';
import { useEffect, useId, useState, type Ref } from 'react';
import { TextField } from '@/components/ui/Field';
import { cn } from '@/lib/cn';
import { useDebounced } from '@/lib/useDebounced';
import { MIN_LETTERS, placesQuery, type Place } from './data';

type CityFieldProps = {
  label: string;
  /** The chosen place, or the text typed so far. */
  value: Place | string;
  onChange: (value: Place | string) => void;
  onBlur?: () => void;
  error?: string;
  name?: string;
  ref?: Ref<HTMLInputElement>;
};

const sameName = (place: Place, text: string) => place.name.toLowerCase() === text.split(',')[0]!.trim().toLowerCase();

/** A text field with a list of real cities below it. Only a city from the list counts as an answer. */
export function CityField({ label, value, onChange, onBlur, error, ...input }: CityFieldProps) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const chosen = typeof value === 'object' ? value : null;
  const text = typeof value === 'object' ? value.name : value;
  const typed = typeof value === 'string' ? value.trim() : '';
  const settled = useDebounced(typed);
  const search = useQuery(placesQuery(settled));
  const isCurrent = typed.length >= MIN_LETTERS && settled === typed;
  const places = isCurrent ? search.data : undefined;

  const choose = (place: Place) => {
    onChange(place);
    setOpen(false);
  };

  // Someone who typed a full city name and moved on has chosen it. This also fills in the home city.
  const exact = places?.find((place) => sameName(place, typed));
  useEffect(() => {
    if (!open && exact) onChange(exact);
  }, [open, exact, onChange]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === 'Escape') return setOpen(false);
    if (!open || !places?.length) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((active + (event.key === 'ArrowDown' ? 1 : -1) + places.length) % places.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      choose(places[active]!);
    }
  };

  const showList = open && Boolean(places?.length);
  const status =
    typed.length < MIN_LETTERS || chosen
      ? undefined
      : search.error && isCurrent
        ? search.error.message
        : places?.length === 0
          ? `No place called “${typed}” found. Check the spelling.`
          : undefined;

  return (
    <TextField
      {...input}
      label={label}
      error={error ?? status}
      hint={chosen?.region || undefined}
      value={text}
      onChange={(event) => {
        onChange(event.target.value);
        setActive(0);
        setOpen(true);
      }}
      onBlur={() => {
        setOpen(false);
        onBlur?.();
      }}
      onKeyDown={onKeyDown}
      role="combobox"
      aria-expanded={showList}
      aria-controls={showList ? listId : undefined}
      aria-autocomplete="list"
      aria-activedescendant={showList ? `${listId}-${active}` : undefined}
      autoComplete="off"
      autoCorrect="off"
      spellCheck={false}
      className="pr-3.5"
      trailing={
        showList && (
          <ul
            id={listId}
            role="listbox"
            aria-label={label}
            className="absolute inset-x-0 top-full z-30 mt-1.5 overflow-hidden rounded-xl border border-control bg-surface shadow-lg shadow-black/10"
          >
            {places!.map((place, index) => (
              <li
                key={place.id}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === active}
                // Keeps the focus in the field, so the list is still there when the click arrives.
                onMouseDown={(event) => event.preventDefault()}
                onMouseMove={() => setActive(index)}
                onClick={() => choose(place)}
                className={cn('flex min-h-12 cursor-pointer flex-col justify-center px-3.5 py-1.5', index === active && 'bg-secondary')}
              >
                <span className="font-medium">{place.name}</span>
                {place.region && <span className="text-sm text-muted">{place.region}</span>}
              </li>
            ))}
          </ul>
        )
      }
    />
  );
}
