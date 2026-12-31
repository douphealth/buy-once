import { useEffect, useId, useState } from "react";

/** Text field for a number. It can be emptied and typed digit by digit; an empty field is "unknown" (null), never 0. */
export function NumberField({ label, value, onChange, max, placeholder, hint }: {
  label: string; value: number | null; onChange: (value: number | null) => void; max: number; placeholder?: string; hint?: string;
}) {
  const id = useId();
  const [text, setText] = useState(value === null ? "" : String(value));
  const read = (raw: string) => {
    const clean = raw.trim().replace(",", ".");
    if (clean === "") return null;
    const n = Number(clean);
    return Number.isFinite(n) && n >= 0 && n <= max ? n : undefined;
  };
  const parsed = read(text);
  // Follow changes from outside (another device, the slider) without disturbing what is being typed.
  useEffect(() => { setText((now) => (read(now) === value ? now : value === null ? "" : String(value))); }, [value]);
  return (
    <div>
      <label htmlFor={id} className="eyebrow mb-2 block text-muted-foreground">{label}</label>
      <input
        id={id} aria-describedby={parsed === undefined || hint ? `${id}-note` : undefined}
        type="text" inputMode="decimal" autoComplete="off" value={text} placeholder={placeholder}
        aria-invalid={parsed === undefined}
        onChange={(e) => { setText(e.target.value); const n = read(e.target.value); if (n !== undefined) onChange(n); }}
        onBlur={() => { if (parsed === undefined) setText(value === null ? "" : String(value)); }}
        className="min-h-11 w-full border border-input bg-background p-2"
      />
      {parsed === undefined
        ? <span id={`${id}-note`} role="alert" className="mt-1 block text-xs font-medium">Enter a number from 0 to {max.toLocaleString("en-US")}.</span>
        : hint && <span id={`${id}-note`} className="mt-1 block text-xs text-muted-foreground">{hint}</span>}
    </div>
  );
}
