import {
  Bookmark,
  Calculator,
  RefreshCw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { FilterState, TRAIT_LABELS } from '../types';

interface FilterBarProps {
  filters: FilterState;
  onChange: (next: FilterState) => void;
  counts: { has_room: number; seeking_room: number };
  savedCount: number;
  onOpenFilters: () => void;
  onOpenCalculator: () => void;
  onRefresh: () => void;
  loading: boolean;
}

export function FilterBar({
  filters,
  onChange,
  counts,
  savedCount,
  onOpenFilters,
  onOpenCalculator,
  onRefresh,
  loading,
}: FilterBarProps) {
  const activeFilterCount =
    (filters.city !== 'all' ? 1 : 0) +
    (filters.area ? 1 : 0) +
    (filters.gender !== 'all' ? 1 : 0) +
    (filters.maxBudget.trim() ? 1 : 0) +
    filters.traits.length;

  const hasAnyActive =
    activeFilterCount > 0 || Boolean(filters.search.trim());

  const clearChip = (patch: Partial<FilterState>) => {
    onChange({ ...filters, ...patch });
  };

  return (
    <div className="space-y-4">
      {/* Single clean toolbar row */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#132A51]/[0.08]">
        <div
          role="tablist"
          aria-label="Elan kateqoriyası"
          className="flex items-center gap-6 overflow-x-auto no-scrollbar -mb-px"
        >
          <button
            role="tab"
            type="button"
            aria-selected={!filters.onlySaved && filters.category === 'has_room'}
            onClick={() =>
              onChange({ ...filters, onlySaved: false, category: 'has_room' })
            }
            className={`pb-3.5 text-sm whitespace-nowrap transition-colors cursor-pointer border-b-2 flex items-center gap-1.5 ${
              !filters.onlySaved && filters.category === 'has_room'
                ? 'border-[#F29E16] text-[#132A51] font-bold'
                : 'border-transparent text-slate-500 hover:text-[#132A51] font-medium'
            }`}
          >
            <span>Evi olanlar</span>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {counts.has_room}
            </span>
          </button>

          <button
            role="tab"
            type="button"
            aria-selected={
              !filters.onlySaved && filters.category === 'seeking_room'
            }
            onClick={() =>
              onChange({
                ...filters,
                onlySaved: false,
                category: 'seeking_room',
              })
            }
            className={`pb-3.5 text-sm whitespace-nowrap transition-colors cursor-pointer border-b-2 flex items-center gap-1.5 ${
              !filters.onlySaved && filters.category === 'seeking_room'
                ? 'border-[#F29E16] text-[#132A51] font-bold'
                : 'border-transparent text-slate-500 hover:text-[#132A51] font-medium'
            }`}
          >
            <span>Birlikdə axtaranlar</span>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {counts.seeking_room}
            </span>
          </button>

          <button
            role="tab"
            type="button"
            aria-selected={filters.onlySaved}
            onClick={() =>
              onChange({ ...filters, onlySaved: !filters.onlySaved })
            }
            className={`pb-3.5 text-sm whitespace-nowrap transition-colors cursor-pointer border-b-2 flex items-center gap-1.5 ${
              filters.onlySaved
                ? 'border-[#F29E16] text-[#132A51] font-bold'
                : 'border-transparent text-slate-500 hover:text-[#132A51] font-medium'
            }`}
          >
            <Bookmark
              className={`w-3.5 h-3.5 ${
                filters.onlySaved ? 'text-[#F29E16]' : ''
              }`}
              fill={filters.onlySaved ? 'currentColor' : 'none'}
            />
            <span>Seçilmişlər</span>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {savedCount}
            </span>
          </button>
        </div>

        {/* Right side compact controls */}
        <div className="flex items-center gap-2 pb-2.5">
          <button
            type="button"
            onClick={onOpenFilters}
            className={`inline-flex items-center gap-2 h-9 px-3.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              activeFilterCount > 0
                ? 'border-[#132A51] bg-[#132A51] text-white'
                : 'border-[#132A51]/15 bg-white text-[#132A51] hover:border-[#132A51]/40'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>
              Filtrlər{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCalculator}
            title="Kirayə bölgü kalkulyatoru"
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-[#132A51]/15 bg-white text-xs font-medium text-[#132A51]/80 hover:text-[#132A51] hover:border-[#132A51]/40 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Calculator className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Kalkulyator</span>
          </button>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            aria-label="Yenilə"
            title="Elanları yenilə"
            className="inline-flex items-center justify-center h-9 w-9 rounded-full border border-[#132A51]/15 bg-white text-[#132A51]/70 hover:text-[#132A51] hover:border-[#132A51]/40 disabled:opacity-50 transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Active removable filters row */}
      {hasAnyActive && (
        <div className="flex flex-wrap items-center gap-2">
          {filters.city !== 'all' && (
            <button
              type="button"
              onClick={() => clearChip({ city: 'all', area: '' })}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[#132A51]/[0.06] hover:bg-[#132A51]/[0.1] text-xs font-medium text-[#132A51] cursor-pointer"
            >
              <span>{filters.city}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {filters.area && (
            <button
              type="button"
              onClick={() => clearChip({ area: '' })}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[#132A51]/[0.06] hover:bg-[#132A51]/[0.1] text-xs font-medium text-[#132A51] cursor-pointer"
            >
              <span>{filters.area}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {filters.gender !== 'all' && (
            <button
              type="button"
              onClick={() => clearChip({ gender: 'all' })}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[#132A51]/[0.06] hover:bg-[#132A51]/[0.1] text-xs font-medium text-[#132A51] cursor-pointer"
            >
              <span>{filters.gender === 'male' ? 'Kişi' : 'Qadın'}</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {filters.maxBudget.trim() && (
            <button
              type="button"
              onClick={() => clearChip({ maxBudget: '' })}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[#132A51]/[0.06] hover:bg-[#132A51]/[0.1] text-xs font-mono font-medium text-[#132A51] cursor-pointer"
            >
              <span>≤ {filters.maxBudget} ₼</span>
              <X className="w-3 h-3" />
            </button>
          )}
          {filters.traits.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() =>
                clearChip({ traits: filters.traits.filter((x) => x !== t) })
              }
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[#FFF6E6] hover:bg-[#FFECC7] text-xs font-semibold text-[#8F5500] border border-[#F29E16]/35 cursor-pointer"
            >
              <span>{TRAIT_LABELS[t] || t}</span>
              <X className="w-3 h-3" />
            </button>
          ))}
          {filters.search.trim() && (
            <button
              type="button"
              onClick={() => clearChip({ search: '' })}
              className="inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-[#132A51]/[0.06] hover:bg-[#132A51]/[0.1] text-xs font-medium text-[#132A51] cursor-pointer"
            >
              <span>“{filters.search.trim()}”</span>
              <X className="w-3 h-3" />
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              onChange({
                ...filters,
                city: 'all',
                area: '',
                gender: 'all',
                maxBudget: '',
                search: '',
                traits: [],
                sort: 'newest',
              })
            }
            className="text-xs font-semibold text-slate-500 hover:text-[#132A51] underline underline-offset-4 ml-1 cursor-pointer"
          >
            Sıfırla
          </button>
        </div>
      )}
    </div>
  );
}
