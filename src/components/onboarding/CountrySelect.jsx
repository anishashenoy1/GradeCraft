import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Search } from "lucide-react";
import { filterCountries } from "../../data/countries";

export function CountrySelect({ value, onChange, hasError }) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  const matchingCountries = filterCountries(searchQuery);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
        setSearchQuery("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  const handleSelect = (country) => {
    onChange(country);
    setIsOpen(false);
    setSearchQuery("");
  };

  const handleSearchKeyDown = (event) => {
    if (event.key === "Escape") {
      setIsOpen(false);
      setSearchQuery("");
    } else if (event.key === "Enter" && matchingCountries.length > 0) {
      event.preventDefault();
      handleSelect(matchingCountries[0]);
    }
  };

  return (
    <div ref={containerRef} className="relative mt-1.5">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between rounded-xl border bg-[#0d0d16] px-3.5 py-2.5 text-left text-sm text-white outline-none transition focus:border-violet-500 ${
          hasError ? "border-rose-500/60" : "border-white/10"
        }`}
      >
        <span className={value ? "text-white" : "text-slate-600"}>
          {value || "Select a country"}
        </span>
        <ChevronDown
          size={16}
          className={`text-slate-400 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-xl border border-white/10 bg-[#151522] shadow-2xl shadow-black/50">
          <div className="flex items-center gap-2 border-b border-white/8 px-3 py-2.5">
            <Search size={14} className="shrink-0 text-slate-500" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search country..."
              aria-label="Search country"
              className="w-full bg-transparent text-xs text-white outline-none placeholder:text-slate-500"
            />
          </div>

          <ul
            role="listbox"
            className="max-h-56 overflow-y-auto py-1 text-xs"
          >
            {matchingCountries.length > 0 ? (
              matchingCountries.map((country) => {
                const selected = country === value;
                return (
                  <li key={country}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => handleSelect(country)}
                      className={`flex w-full items-center justify-between px-3.5 py-2 text-left transition ${
                        selected
                          ? "bg-violet-600/20 font-medium text-violet-300"
                          : "text-slate-200 hover:bg-white/5"
                      }`}
                    >
                      <span>{country}</span>
                      {selected && <Check size={14} className="text-violet-400" />}
                    </button>
                  </li>
                );
              })
            ) : (
              <li className="px-3.5 py-3 text-center text-slate-500">
                No matching countries found
              </li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
