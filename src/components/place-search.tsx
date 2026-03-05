"use client";

import { useEffect, useRef, useState } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import { searchPlaces } from "@/lib/geocoding";
import type { Place, SearchResult } from "@/lib/types";

interface PlaceSearchProps {
  id: string;
  label: string;
  variant: "origin" | "destination";
  value: Place | null;
  isActive: boolean;
  onSelect: (place: Place) => void;
  onClear: () => void;
  onFocus: () => void;
}

const variantStyles = {
  origin: {
    dot: "bg-cyan-500",
    ring: "border-cyan-500/60",
    highlight: "bg-cyan-500/20 text-white",
  },
  destination: {
    dot: "bg-orange-500",
    ring: "border-orange-500/60",
    highlight: "bg-orange-500/20 text-white",
  },
};

export function PlaceSearch({
  id,
  label,
  variant,
  value,
  isActive,
  onSelect,
  onClear,
  onFocus,
}: PlaceSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const debouncedQuery = useDebounce(query, 300);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Sync external value → input text
  useEffect(() => {
    setQuery(value?.name ?? "");
    setResults([]);
    setIsOpen(false);
  }, [value]);

  // Fetch suggestions
  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.length < 2) {
      setResults([]);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    searchPlaces(debouncedQuery, controller.signal).then((res) => {
      if (!controller.signal.aborted) {
        setResults(res);
        setIsOpen(res.length > 0);
        setActiveIndex(-1);
      }
    });

    return () => controller.abort();
  }, [debouncedQuery]);

  // Close on outside click
  useEffect(() => {
    function onMouseDown(e: MouseEvent) {
      if (!containerRef.current?.contains(e.target as Node)) setIsOpen(false);
    }
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, []);

  function selectResult(result: SearchResult) {
    onSelect({
      name: result.name,
      lat: result.lat,
      lng: result.lng,
      country: result.country,
    });
    setResults([]);
    setIsOpen(false);
    inputRef.current?.blur();
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!isOpen) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      selectResult(results[activeIndex]);
    } else if (e.key === "Escape") {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  }

  function handleBlur() {
    // Restore display text to current value if user didn't commit a selection
    setTimeout(() => {
      if (!isOpen) setQuery(value?.name ?? "");
    }, 150);
  }

  const styles = variantStyles[variant];

  return (
    <div ref={containerRef} className="relative">
      <div className="mb-1.5 flex items-center gap-1.5">
        <div className={`h-2 w-2 rounded-full ${styles.dot}`} />
        <label
          htmlFor={id}
          className="cursor-pointer text-xs font-medium text-white/50"
        >
          {label}
        </label>
      </div>
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!e.target.value) onClear();
          }}
          onFocus={(e) => {
            onFocus();
            e.target.select();
            if (results.length > 0) setIsOpen(true);
          }}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          placeholder={`Search ${label.toLowerCase()}...`}
          autoComplete="off"
          className={`w-full rounded-lg border px-3 py-2 text-sm text-white placeholder-white/25 outline-none transition-all duration-150 ${
            isActive ? styles.ring : "border-white/10 focus:border-white/25"
          } bg-white/5 focus:bg-white/8`}
        />
      </div>
      {isOpen && results.length > 0 && (
        <ul className="absolute top-full z-50 mt-1 w-full overflow-hidden rounded-lg border border-white/10 bg-zinc-900/95 shadow-2xl backdrop-blur-xl">
          {results.map((result, i) => (
            <li key={`${result.lat}-${result.lng}-${result.name}`}>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()} // prevent blur before click
                onClick={() => selectResult(result)}
                onMouseEnter={() => setActiveIndex(i)}
                className={`w-full px-3 py-2.5 text-left text-sm transition-colors ${
                  i === activeIndex
                    ? styles.highlight
                    : "text-white/65 hover:bg-white/5"
                }`}
              >
                <span className="block truncate">{result.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
