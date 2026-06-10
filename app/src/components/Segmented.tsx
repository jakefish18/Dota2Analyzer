"use client";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  tone?: "green" | "red";
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  size = "md",
}: {
  options: SegmentedOption<T>[];
  value: T | null;
  onChange: (v: T) => void;
  size?: "md" | "sm";
}) {
  return (
    <div className={"segmented segmented-" + size} role="radiogroup">
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={active}
            className={"segmented-btn" + (active ? " active" : "") + (active && opt.tone ? " tone-" + opt.tone : "")}
            onClick={() => onChange(opt.value)}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
