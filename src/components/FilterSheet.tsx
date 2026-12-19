import { X } from 'lucide-react';
import {
  BAKU_METROS,
  CITIES,
  CityOption,
  FilterState,
  GenderOption,
  SortOption,
  TRAIT_OPTIONS,
  TraitKey,
} from '../types';

interface FilterSheetProps {
  open: boolean;
  filters: FilterState;
  matchCount: number;
  onChange: (next: FilterState) => void;
  onReset: () => void;
  onClose: () => void;
}

export function FilterSheet({
  open,
  filters,
  matchCount,
  onChange,
  onReset,
  onClose,
}: FilterSheetProps) {
  if (!open) return null;

  const toggleTrait = (key: TraitKey) => {
    const exists = filters.traits.includes(key);
    onChange({
      ...filters,
      traits: exists
        ? filters.traits.filter((t) => t !== key)
        : [...filters.traits, key],
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="filter-sheet-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0B1A34]/45 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl max-h-[88dvh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 pt-5 pb-4 border-b border-[#132A51]/[0.07] flex items-center justify-between relative">
          <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto absolute left-1/2 -translate-x-1/2 top-2.5 sm:hidden" />
          <h2
            id="filter-sheet-title"
            className="text-base font-bold text-[#132A51]"
          >
            Filtrlər və sıralama
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Bağla"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-400 hover:text-[#132A51] hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#132A51]/80">
                Şəhər
              </span>
              <select
                value={filters.city}
                onChange={(e) => {
                  const nextCity = e.target.value as CityOption | 'all';
                  onChange({
                    ...filters,
                    city: nextCity,
                    area: nextCity === 'Bakı' ? filters.area : '',
                  });
                }}
                className="w-full h-11 px-3.5 rounded-xl bg-[#F8F9FB] border border-[#132A51]/15 text-sm text-[#132A51] focus:bg-white focus:border-[#132A51] outline-none"
              >
                <option value="all">Bütün şəhərlər</option>
                {CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </label>

            {filters.city === 'Bakı' && (
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#132A51]/80">
                  Metro / Ərazi
                </span>
                <select
                  value={filters.area}
                  onChange={(e) =>
                    onChange({ ...filters, area: e.target.value })
                  }
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F8F9FB] border border-[#132A51]/15 text-sm text-[#132A51] focus:bg-white focus:border-[#132A51] outline-none"
                >
                  <option value="">Bütün metrolar</option>
                  {BAKU_METROS.map((metro) => (
                    <option key={metro} value={metro}>
                      {metro}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>

          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold text-[#132A51]/80">
              Cins
            </legend>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { value: 'all', label: 'Fərqi yoxdur' },
                  { value: 'male', label: 'Kişi' },
                  { value: 'female', label: 'Qadın' },
                ] as { value: GenderOption | 'all'; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChange({ ...filters, gender: opt.value })}
                  className={`h-11 rounded-xl border text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                    filters.gender === opt.value
                      ? 'border-[#132A51] bg-[#132A51] text-white'
                      : 'border-[#132A51]/15 bg-white text-[#132A51]/80 hover:border-[#132A51]/40'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="space-y-2">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#132A51]/80">
                Maksimum aylıq büdcə (AZN / nəfər)
              </span>
              <input
                type="number"
                inputMode="numeric"
                min={20}
                max={2000}
                step={10}
                placeholder="Məs: 200"
                value={filters.maxBudget}
                onChange={(e) =>
                  onChange({ ...filters, maxBudget: e.target.value })
                }
                className="w-full h-11 px-3.5 rounded-xl bg-[#F8F9FB] border border-[#132A51]/15 text-sm font-mono tabular-nums text-[#132A51] placeholder:font-sans placeholder:text-slate-400 focus:bg-white focus:border-[#132A51] outline-none"
              />
            </label>
            <div className="flex flex-wrap gap-2">
              {['100', '150', '200', '250', '350'].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() =>
                    onChange({
                      ...filters,
                      maxBudget: filters.maxBudget === val ? '' : val,
                    })
                  }
                  className={`h-8 px-3 rounded-full border text-xs font-mono tabular-nums transition-colors cursor-pointer ${
                    filters.maxBudget === val
                      ? 'border-[#132A51] bg-[#132A51] text-white'
                      : 'border-[#132A51]/15 bg-white text-slate-600 hover:border-[#132A51]/40'
                  }`}
                >
                  ≤ {val} ₼
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#132A51]/80">
              Sıralama
            </span>
            <select
              value={filters.sort}
              onChange={(e) =>
                onChange({ ...filters, sort: e.target.value as SortOption })
              }
              className="w-full h-11 px-3.5 rounded-xl bg-[#F8F9FB] border border-[#132A51]/15 text-sm text-[#132A51] focus:bg-white focus:border-[#132A51] outline-none"
            >
              <option value="newest">Ən yenilər</option>
              <option value="budget_asc">Əvvəlcə ucuz</option>
              <option value="budget_desc">Əvvəlcə baha</option>
              <option value="expiring_soon">Bitməyə yaxın</option>
            </select>
          </label>

          <fieldset className="space-y-2">
            <legend className="text-xs font-semibold text-[#132A51]/80">
              Xarakter və vərdişlər
            </legend>
            <div className="flex flex-wrap gap-2">
              {TRAIT_OPTIONS.map((trait) => {
                const selected = filters.traits.includes(trait.key);
                return (
                  <button
                    key={trait.key}
                    type="button"
                    onClick={() => toggleTrait(trait.key)}
                    className={`h-9 px-3.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#F29E16] bg-[#FFF6E6] text-[#8F5500]'
                        : 'border-[#132A51]/15 bg-white text-slate-700 hover:border-[#132A51]/40'
                    }`}
                  >
                    {trait.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        <div className="px-6 py-4 border-t border-[#132A51]/[0.07] flex items-center justify-between gap-3 bg-white">
          <button
            type="button"
            onClick={onReset}
            className="text-sm font-semibold text-slate-500 hover:text-[#132A51] underline underline-offset-4 cursor-pointer"
          >
            Təmizlə
          </button>
          <button
            type="button"
            onClick={onClose}
            className="h-11 px-6 rounded-full bg-[#132A51] hover:bg-[#0E203F] text-white text-sm font-semibold cursor-pointer tabular-nums"
          >
            {matchCount} elanı göstər
          </button>
        </div>
      </div>
    </div>
  );
}
