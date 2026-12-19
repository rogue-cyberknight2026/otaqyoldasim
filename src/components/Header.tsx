import { LogOut, Plus } from 'lucide-react';
import { AppView } from '../types';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../lib/validation';
import { BrandLogo } from './BrandLogo';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  hasMyListing: boolean;
}

export function Header({ activeView, onNavigate, hasMyListing }: HeaderProps) {
  const { user, openAuthModal, signOut } = useAuth();

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/92 backdrop-blur-md border-b border-[#132A51]/[0.07]">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
        {/* Zone 1: Brand logo + wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('feed')}
          aria-label="Otaq Yoldaşım ana səhifə"
          className="whitespace-nowrap shrink-0 cursor-pointer"
        >
          <BrandLogo variant="horizontal" size="md" />
        </button>

        {/* Zone 2: Calm text navigation */}
        <nav
          aria-label="Əsas naviqasiya"
          className="hidden md:flex items-center gap-8 text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => onNavigate('feed')}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeView === 'feed'
                ? 'text-[#132A51] font-bold'
                : 'text-slate-500 hover:text-[#132A51]'
            }`}
          >
            Elanlar
          </button>
          <button
            type="button"
            onClick={() => onNavigate('my-listing')}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeView === 'my-listing'
                ? 'text-[#132A51] font-bold'
                : 'text-slate-500 hover:text-[#132A51]'
            }`}
          >
            {hasMyListing ? 'Elanım' : 'Elan yerləşdir'}
          </button>
          <button
            type="button"
            onClick={() => onNavigate('rules')}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeView === 'rules'
                ? 'text-[#132A51] font-bold'
                : 'text-slate-500 hover:text-[#132A51]'
            }`}
          >
            Qaydalar
          </button>
        </nav>

        {/* Zone 3: Single crisp primary action */}
        <div className="flex items-center gap-2 shrink-0">
          {user ? (
            <>
              <button
                type="button"
                onClick={() => onNavigate('my-listing')}
                className="hidden sm:inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-[#132A51] hover:bg-[#0E203F] text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 text-[#F29E16]" />
                {hasMyListing ? 'Elanım' : 'Elan yarat'}
              </button>
              <div className="flex items-center gap-1 pl-1">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'Profil'}
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-full object-cover border border-[#132A51]/10"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-full bg-[#FFF6E6] text-[#132A51] text-xs font-bold flex items-center justify-center border border-[#F29E16]/40">
                    {getInitials(user.displayName || user.email || 'T')}
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => void signOut()}
                  aria-label="Hesabdan çıx"
                  title="Hesabdan çıx"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-400 hover:text-[#132A51] hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="inline-flex items-center justify-center h-10 px-5 rounded-full bg-[#132A51] hover:bg-[#0E203F] text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              Daxil ol
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
