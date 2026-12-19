import { Home, PlusSquare, ShieldCheck } from 'lucide-react';
import { AppView } from '../types';

interface MobileBottomNavProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  hasMyListing: boolean;
}

export function MobileBottomNav({
  activeView,
  onNavigate,
  hasMyListing,
}: MobileBottomNavProps) {
  const items: {
    id: AppView;
    label: string;
    icon: typeof Home;
  }[] = [
    { id: 'feed', label: 'Elanlar', icon: Home },
    {
      id: 'my-listing',
      label: hasMyListing ? 'Elanım' : 'Elan yarat',
      icon: PlusSquare,
    },
    { id: 'rules', label: 'Qaydalar', icon: ShieldCheck },
  ];

  return (
    <nav
      aria-label="Mobil naviqasiya"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#132A51]/[0.07] pb-safe"
    >
      <div className="grid grid-cols-3 h-16 items-center">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center justify-center min-h-[48px] gap-1 transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#132A51] font-bold'
                  : 'text-slate-400 hover:text-[#132A51] font-medium'
              }`}
            >
              <Icon
                className="w-5 h-5"
                strokeWidth={isActive ? 2.35 : 1.75}
              />
              <span className="text-[11px] leading-none whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
