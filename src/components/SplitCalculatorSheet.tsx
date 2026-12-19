import { useState } from 'react';
import { Calculator, X } from 'lucide-react';

interface SplitCalculatorSheetProps {
  open: boolean;
  onClose: () => void;
  onApplyBudgetFilter: (budget: number) => void;
}

export function SplitCalculatorSheet({
  open,
  onClose,
  onApplyBudgetFilter,
}: SplitCalculatorSheetProps) {
  const [rent, setRent] = useState('450');
  const [utilities, setUtilities] = useState('60');
  const [internet, setInternet] = useState('25');
  const [people, setPeople] = useState(3);

  if (!open) return null;

  const totalRent = Math.max(0, Number(rent) || 0);
  const totalUtilities = Math.max(0, Number(utilities) || 0);
  const totalInternet = Math.max(0, Number(internet) || 0);
  const grandTotal = totalRent + totalUtilities + totalInternet;
  const perPersonRent = Math.ceil(totalRent / people);
  const perPersonTotal = Math.ceil(grandTotal / people);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="calc-sheet-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-6 pb-8 sm:pb-6 shadow-2xl max-h-[90dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Calculator className="w-5 h-5 text-[#F29E16] shrink-0" />
            <div>
              <h2
                id="calc-sheet-title"
                className="font-display text-lg font-bold text-[#132A51]"
              >
                Kirayə bölgü kalkulyatoru
              </h2>
              <p className="text-xs text-slate-500">
                1 tələbəyə düşən real aylıq xərci hesablayın
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Bağla"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700">
              Ümumi aylıq kirayə (AZN)
            </span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={10000}
              step={10}
              value={rent}
              onChange={(e) => setRent(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-sm text-[#132A51] tabular-nums focus:bg-white focus:border-[#132A51] outline-none"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">
                Kommunal (qaz/su/işıq)
              </span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={2000}
                step={5}
                value={utilities}
                onChange={(e) => setUtilities(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-sm text-[#132A51] tabular-nums focus:bg-white focus:border-[#132A51] outline-none"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">
                İnternet / bina haqqı
              </span>
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={500}
                step={5}
                value={internet}
                onChange={(e) => setInternet(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 font-mono text-sm text-[#132A51] tabular-nums focus:bg-white focus:border-[#132A51] outline-none"
              />
            </label>
          </div>

          <fieldset className="space-y-1.5">
            <legend className="text-xs font-semibold text-slate-700">
              Nəfər sayı
            </legend>
            <div className="grid grid-cols-4 gap-2">
              {[2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setPeople(n)}
                  className={`h-11 rounded-xl border text-sm font-mono font-semibold transition-colors cursor-pointer ${
                    people === n
                      ? 'border-[#132A51] bg-[#132A51] text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white'
                  }`}
                >
                  {n} nəfər
                </button>
              ))}
            </div>
          </fieldset>

          {/* Output summary */}
          <div className="bg-[#132A51] text-white rounded-2xl p-4 space-y-3">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-xs text-slate-300">1 nəfərə ümumi xərc</span>
              <span className="font-mono text-2xl font-semibold text-[#F29E16] tabular-nums">
                {perPersonTotal} AZN
              </span>
            </div>
            <div className="h-px bg-white/15" />
            <div className="flex items-center justify-between text-xs text-slate-200 tabular-nums">
              <span>Yalnız kirayə payı: {perPersonRent} AZN</span>
              <span>Ümumi ev: {grandTotal} AZN</span>
            </div>
          </div>

          <button
            type="button"
            disabled={perPersonTotal < 20}
            onClick={() => {
              onApplyBudgetFilter(Math.min(2000, Math.max(20, perPersonRent)));
              onClose();
            }}
            className="w-full h-12 rounded-xl bg-[#F29E16] hover:bg-[#DB8B0D] disabled:opacity-50 text-[#132A51] text-sm font-bold transition-colors cursor-pointer"
          >
            {perPersonRent} AZN büdcə ilə elanlara bax
          </button>
        </div>
      </div>
    </div>
  );
}
