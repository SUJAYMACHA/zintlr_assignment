import { Search } from "lucide-react";

interface SearchInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

export function SearchInput({ label, value, onChange }: SearchInputProps) {
  return (
    <label className="flex h-9 w-full items-center gap-2 rounded-lg border border-line bg-white px-3 focus-within:border-brand sm:w-72">
      <Search size={16} aria-hidden className="shrink-0 text-ink-soft" />
      <input
        type="search"
        aria-label={label}
        placeholder="Search by name, email or role"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full bg-transparent text-[13px] outline-none placeholder:text-muted"
      />
    </label>
  );
}
