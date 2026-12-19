"use client";

import { useId, useState, type KeyboardEvent } from "react";
import type { Institution } from "@/lib/students";

type Props = { institutions: Institution[]; initial: { id: number | null; name: string } };

function matches(institution: Institution, query: string) {
  const text = `${institution.name} ${institution.shortName ?? ""}`.toLowerCase();
  return query.split(/\s+/).every((word) => text.includes(word));
}

/** Search the listed institutions by name or short name, or keep what you typed as a new one. */
export function InstitutionPicker({ institutions, initial }: Props) {
  const listId = useId();
  const [text, setText] = useState(initial.name);
  const [pickedId, setPickedId] = useState<number | null>(initial.id);
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState(0);
  const query = text.trim().toLowerCase();
  const shown = query && pickedId === null ? institutions.filter((entry) => matches(entry, query)) : institutions;
  const isExact = institutions.some((entry) => entry.name.toLowerCase() === query);
  const options = [
    ...shown.map((entry) => ({ key: String(entry.id), label: entry.name, hint: entry.shortName, institution: entry })),
    ...(query && !isExact && pickedId === null ? [{ key: "typed", label: `Use "${text.trim()}"`, hint: "Not in the list", institution: null }] : []),
  ];

  function choose(index: number) {
    const option = options[index];
    if (!option) return;
    if (option.institution) {
      setText(option.institution.name);
      setPickedId(option.institution.id);
    }
    setIsOpen(false);
  }

  function onKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      setIsOpen(true);
      setActive((index) => Math.min(options.length - 1, index + 1));
    } else if (event.key === "ArrowUp") {
      setActive((index) => Math.max(0, index - 1));
    } else if (event.key === "Enter" && isOpen && options.length > 0) {
      choose(active);
    } else if (event.key === "Escape") {
      setIsOpen(false);
      return;
    } else {
      return;
    }
    event.preventDefault();
  }

  return (
    <div className="picker">
      <input type="hidden" name="institutionId" value={pickedId ?? ""} />
      <input
        id="institution"
        name="institution"
        role="combobox"
        aria-expanded={isOpen && options.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={isOpen && options[active] ? `${listId}-${options[active].key}` : undefined}
        autoComplete="off"
        required
        maxLength={120}
        value={text}
        placeholder="Search, for example BZU or Agriculture"
        onChange={(event) => {
          setText(event.target.value);
          setPickedId(null);
          setActive(0);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setIsOpen(false)}
        onKeyDown={onKey}
      />
      {isOpen && options.length > 0 && (
        <ul className="picker-list" id={listId} role="listbox">
          {options.map((option, index) => (
            <li
              key={option.key}
              id={`${listId}-${option.key}`}
              role="option"
              aria-selected={index === active}
              onMouseDown={(event) => {
                event.preventDefault();
                choose(index);
              }}
              onMouseEnter={() => setActive(index)}
            >
              <span>{option.label}</span>
              {option.hint && <small>{option.hint}</small>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
