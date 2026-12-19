import { useCallback, useEffect, useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { AppView, FilterState, Listing, TRAIT_LABELS } from './types';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { FilterBar } from './components/FilterBar';
import { FilterSheet } from './components/FilterSheet';
import { ListingCard } from './components/ListingCard';
import { ListingDetailSheet } from './components/ListingDetailSheet';
import { SplitCalculatorSheet } from './components/SplitCalculatorSheet';
import { ContactSheet } from './components/ContactSheet';
import { ReportSheet } from './components/ReportSheet';
import { AuthModal } from './components/AuthModal';
import { EmailVerificationBanner } from './components/EmailVerificationBanner';
import { MyListingView } from './components/MyListingView';
import { RulesView } from './components/RulesView';
import { BrandLogo } from './components/BrandLogo';
import { useSavedListings } from './hooks/useSavedListings';
import { fetchActiveListings, fetchMyListing } from './lib/listingsService';

const HERO_IMAGE = '/src/assets/images/baku_student_room_hero_1797674650709.jpg';

interface ToastState {
  message: string;
  tone: 'success' | 'error';
}

const DEFAULT_FILTERS: FilterState = {
  category: 'has_room',
  city: 'all',
  area: '',
  gender: 'all',
  maxBudget: '',
  search: '',
  traits: [],
  sort: 'newest',
  onlySaved: false,
};

function AppContent() {
  const { user, emailVerified, authReady, closeAuthModal } = useAuth();
  const { savedIds, isSaved, toggleSaved } = useSavedListings();

  const [activeView, setActiveView] = useState<AppView>('feed');
  const [listings, setListings] = useState<Listing[]>([]);
  const [loadingFeed, setLoadingFeed] = useState(true);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [myListing, setMyListing] = useState<Listing | null>(null);
  const [loadingMyListing, setLoadingMyListing] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [detailTarget, setDetailTarget] = useState<Listing | null>(null);
  const [contactTarget, setContactTarget] = useState<Listing | null>(null);
  const [reportTarget, setReportTarget] = useState<Listing | null>(null);
  const [calculatorOpen, setCalculatorOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const notify = useCallback(
    (message: string, tone: 'success' | 'error' = 'success') => {
      setToast({ message, tone });
    },
    [],
  );

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setFilterSheetOpen(false);
      setContactTarget(null);
      setReportTarget(null);
      setDetailTarget(null);
      setCalculatorOpen(false);
      closeAuthModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeAuthModal]);

  const loadFeed = useCallback(async () => {
    setLoadingFeed(true);
    setFeedError(null);
    try {
      const items = await fetchActiveListings();
      setListings(items);
      const params = new URLSearchParams(window.location.search);
      const sharedId = params.get('elan');
      if (sharedId) {
        const match = items.find((i) => i.ownerId === sharedId);
        if (match) {
          setDetailTarget(match);
          setFilters((prev) => ({ ...prev, category: match.category }));
        }
      }
    } catch {
      setFeedError(
        'Elanları yükləmək alınmadı. İnternet bağlantısını yoxlayıb yenidən cəhd edin.',
      );
    } finally {
      setLoadingFeed(false);
    }
  }, []);

  useEffect(() => {
    void loadFeed();
  }, [loadFeed]);

  useEffect(() => {
    if (!authReady) return;
    if (!user || !emailVerified) {
      setMyListing(null);
      return;
    }
    let cancelled = false;
    setLoadingMyListing(true);
    fetchMyListing(user.uid)
      .then((item) => {
        if (!cancelled) setMyListing(item);
      })
      .catch(() => {
        if (!cancelled) setMyListing(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingMyListing(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, user, emailVerified]);

  const handleMyListingChange = useCallback(
    (next: Listing | null) => {
      setMyListing(next);
      void loadFeed();
    },
    [loadFeed],
  );

  const handleToggleSave = useCallback(
    (listing: Listing) => {
      const added = toggleSaved(listing.ownerId);
      notify(
        added
          ? 'Elan seçilmişlərə əlavə olundu.'
          : 'Elan seçilmişlərdən çıxarıldı.',
        'success',
      );
    },
    [toggleSaved, notify],
  );

  const handleShare = useCallback(
    async (listing: Listing) => {
      const shareUrl = `${window.location.origin}${window.location.pathname}?elan=${encodeURIComponent(listing.ownerId)}`;
      const categoryText =
        listing.category === 'has_room'
          ? 'Evi var, otaq yoldaşı axtarır'
          : 'Birlikdə ev axtarır';
      const summary = `${listing.authorName} — ${categoryText} (${listing.city}, ${listing.area}, ${listing.budget} ₼/ay)`;

      if (typeof navigator.share === 'function') {
        try {
          await navigator.share({
            title: 'Otaq Yoldaşım',
            text: summary,
            url: shareUrl,
          });
          return;
        } catch {
          // cancelled
        }
      }

      try {
        await navigator.clipboard.writeText(`${summary}\n${shareUrl}`);
        notify('Elan linki kopyalandı.', 'success');
      } catch {
        notify('Linki kopyalamaq alınmadı.', 'error');
      }
    },
    [notify],
  );

  const handleReported = useCallback(
    (listingId: string, blocked: boolean, reportCount: number) => {
      if (blocked) {
        setListings((prev) => prev.filter((item) => item.ownerId !== listingId));
        notify('Elan 3 şikayətə çatdığı üçün avtomatik bloklandı.', 'success');
      } else {
        setListings((prev) =>
          prev.map((item) =>
            item.ownerId === listingId ? { ...item, reportCount } : item,
          ),
        );
        notify(`Şikayət qeydə alındı (${reportCount}/3).`, 'success');
      }
    },
    [notify],
  );

  const handleApplyCalculatorBudget = useCallback(
    (budget: number) => {
      setFilters((prev) => ({
        ...prev,
        maxBudget: String(budget),
        sort: 'budget_asc',
      }));
      setActiveView('feed');
      notify(`Büdcə filtri ≤ ${budget} ₼ olaraq tətbiq edildi.`, 'success');
    },
    [notify],
  );

  const counts = useMemo(() => {
    let hasRoom = 0;
    let seekingRoom = 0;
    for (const item of listings) {
      if (item.category === 'has_room') hasRoom += 1;
      else seekingRoom += 1;
    }
    return { has_room: hasRoom, seeking_room: seekingRoom };
  }, [listings]);

  const savedActiveCount = useMemo(
    () => listings.filter((item) => savedIds.includes(item.ownerId)).length,
    [listings, savedIds],
  );

  const filteredListings = useMemo(() => {
    const maxB = filters.maxBudget.trim() ? Number(filters.maxBudget) : null;
    const q = filters.search.trim().toLocaleLowerCase('az');

    const result = listings.filter((item) => {
      if (!filters.onlySaved && item.category !== filters.category) return false;
      if (filters.onlySaved && !savedIds.includes(item.ownerId)) return false;
      if (filters.city !== 'all' && item.city !== filters.city) return false;
      if (
        filters.city === 'Bakı' &&
        filters.area &&
        item.area !== filters.area
      ) {
        return false;
      }
      if (filters.gender !== 'all' && item.gender !== filters.gender) {
        return false;
      }
      if (maxB !== null && Number.isFinite(maxB) && item.budget > maxB) {
        return false;
      }
      if (
        filters.traits.length > 0 &&
        !filters.traits.every((reqTrait) => item.traits.includes(reqTrait))
      ) {
        return false;
      }
      if (q) {
        const traitText = item.traits
          .map((t) => TRAIT_LABELS[t] || t)
          .join(' ');
        const haystack = [
          item.authorName,
          item.city,
          item.area,
          item.university,
          item.description,
          traitText,
        ]
          .join(' ')
          .toLocaleLowerCase('az');
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...result];
    sorted.sort((a, b) => {
      switch (filters.sort) {
        case 'budget_asc':
          return a.budget - b.budget;
        case 'budget_desc':
          return b.budget - a.budget;
        case 'expiring_soon':
          return (
            (a.expiresAt?.toMillis() || 0) - (b.expiresAt?.toMillis() || 0)
          );
        case 'newest':
        default:
          return (
            (b.updatedAt?.toMillis() || 0) - (a.updatedAt?.toMillis() || 0)
          );
      }
    });

    return sorted;
  }, [listings, filters, savedIds]);

  const averageBudget = useMemo(() => {
    if (filteredListings.length === 0) return null;
    const sum = filteredListings.reduce((acc, i) => acc + i.budget, 0);
    return Math.round(sum / filteredListings.length);
  }, [filteredListings]);

  const navigate = (view: AppView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const myTraits = myListing?.traits || [];

  return (
    <div className="min-h-dvh flex flex-col bg-[#F8F9FB]">
      <Header
        activeView={activeView}
        onNavigate={navigate}
        hasMyListing={Boolean(myListing)}
      />

      <main className="flex-1 mx-auto w-full max-w-6xl px-4 sm:px-6 pt-8 sm:pt-12 pb-28 md:pb-16 space-y-10">
        {user && !emailVerified && activeView === 'feed' && (
          <EmailVerificationBanner compact onNotify={notify} />
        )}

        {activeView === 'feed' && (
          <div className="space-y-10">
            {/* Airy editorial hero aligned with Navy + Amber logo */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-5">
                <h1 className="font-display text-[36px] sm:text-[52px] font-extrabold tracking-[-0.035em] text-[#132A51] leading-[1.05] text-balance">
                  Maklersiz otaq yoldaşı tap.
                </h1>
                <p className="text-[15px] sm:text-[17px] text-slate-600 leading-relaxed max-w-xl">
                  Azərbaycan tələbələri üçün tamamilə ödənişsiz, şəkilsiz və
                  sürətli platforma. Evin varsa yoldaş tap, yoxdursa birlikdə ev
                  axtar.
                </p>

                {/* Clean Pill Search Bar with warm Amber CTA */}
                <div className="pt-1 max-w-lg">
                  <div className="relative flex items-center bg-white border border-[#132A51]/12 rounded-full shadow-[0_6px_24px_rgba(19,42,81,0.05)] focus-within:border-[#132A51]/40 transition-colors">
                    <Search className="w-4 h-4 text-slate-400 ml-5 shrink-0 pointer-events-none" />
                    <input
                      type="search"
                      value={filters.search}
                      onChange={(e) =>
                        setFilters({ ...filters, search: e.target.value })
                      }
                      placeholder="Metro, şəhər və ya universitet axtar..."
                      className="w-full h-13 pl-3 pr-4 bg-transparent text-sm text-[#132A51] placeholder:text-slate-400 outline-none rounded-full"
                    />
                    {filters.search && (
                      <button
                        type="button"
                        aria-label="Axtarışı təmizlə"
                        onClick={() => setFilters({ ...filters, search: '' })}
                        className="mr-1.5 h-8 w-8 rounded-full flex items-center justify-center text-slate-400 hover:text-[#132A51] hover:bg-slate-100 cursor-pointer shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => navigate('my-listing')}
                      className="hidden sm:inline-flex items-center justify-center h-10 mr-1.5 px-5 rounded-full bg-[#F29E16] hover:bg-[#DB8B0D] text-[#132A51] text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    >
                      Elan yerləşdir
                    </button>
                  </div>
                </div>

                <p className="text-xs text-slate-500 pt-1">
                  0 AZN komissiya · 1 hesab = 1 elan · 30 gün aktiv · mail.ru və
                  Google ilə giriş
                </p>
              </div>

              {!heroImgFailed && (
                <div className="hidden lg:block lg:col-span-5">
                  <div className="aspect-[4/3] rounded-3xl overflow-hidden bg-slate-100 border border-[#132A51]/[0.07] shadow-[0_20px_50px_rgba(19,42,81,0.08)]">
                    <img
                      src={HERO_IMAGE}
                      alt="Bakıda Xəzər mənzərəli işıqlı tələbə mənzili"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
            </section>

            {/* Feed Section */}
            <section className="space-y-6">
              <FilterBar
                filters={filters}
                onChange={setFilters}
                counts={counts}
                savedCount={savedActiveCount}
                onOpenFilters={() => setFilterSheetOpen(true)}
                onOpenCalculator={() => setCalculatorOpen(true)}
                onRefresh={() => void loadFeed()}
                loading={loadingFeed}
              />

              {!loadingFeed && !feedError && filteredListings.length > 0 && (
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="tabular-nums">
                    {filteredListings.length} elan göstərilir
                  </span>
                  {averageBudget !== null && (
                    <span className="tabular-nums">
                      Orta büdcə:{' '}
                      <strong className="font-mono text-[#132A51]">
                        {averageBudget} ₼
                      </strong>{' '}
                      / ay
                    </span>
                  )}
                </div>
              )}

              {loadingFeed ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="h-60 bg-white border border-[#132A51]/[0.07] rounded-2xl p-6 animate-pulse"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-full bg-slate-100" />
                        <div className="space-y-2 flex-1">
                          <div className="h-3.5 w-2/3 rounded bg-slate-100" />
                          <div className="h-3 w-1/3 rounded bg-slate-100" />
                        </div>
                      </div>
                      <div className="mt-6 space-y-2.5">
                        <div className="h-3 w-full rounded bg-slate-100" />
                        <div className="h-3 w-4/5 rounded bg-slate-100" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : feedError ? (
                <div className="bg-white border border-rose-200 rounded-2xl p-8 text-center">
                  <p className="text-sm text-rose-700">{feedError}</p>
                  <button
                    type="button"
                    onClick={() => void loadFeed()}
                    className="mt-4 h-10 px-5 rounded-full bg-[#132A51] text-white text-xs font-semibold cursor-pointer"
                  >
                    Yenidən yoxla
                  </button>
                </div>
              ) : filteredListings.length === 0 ? (
                <div className="bg-white border border-[#132A51]/[0.07] rounded-3xl px-6 py-16 text-center">
                  <h2 className="font-display text-xl font-bold text-[#132A51]">
                    {filters.onlySaved
                      ? 'Seçilmiş elan yoxdur'
                      : listings.length === 0
                        ? 'Hələ aktiv elan paylaşılmayıb'
                        : 'Uyğun elan tapılmadı'}
                  </h2>
                  <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                    {filters.onlySaved
                      ? 'Bəyəndiyiniz elanlarda əlfəcin işarəsinə toxunaraq bura əlavə edin.'
                      : listings.length === 0
                        ? 'İlk otaq yoldaşı elanını siz yerləşdirin — maklersiz və tamamilə pulsuz.'
                        : 'Axtarış sözünü və ya filtrləri dəyişin.'}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    {(listings.length > 0 || filters.onlySaved) && (
                      <button
                        type="button"
                        onClick={() =>
                          setFilters({
                            ...DEFAULT_FILTERS,
                            category: filters.category,
                          })
                        }
                        className="h-10 px-5 rounded-full border border-[#132A51]/15 bg-white text-sm font-medium text-[#132A51] hover:border-[#132A51]/40 cursor-pointer"
                      >
                        {filters.onlySaved
                          ? 'Bütün elanlar'
                          : 'Filtrləri sıfırla'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => navigate('my-listing')}
                      className="h-10 px-6 rounded-full bg-[#132A51] hover:bg-[#0E203F] text-white text-sm font-semibold cursor-pointer"
                    >
                      {listings.length === 0 ? 'İlk elanı yarat' : 'Elan yarat'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
                  {filteredListings.map((listing) => (
                    <ListingCard
                      key={listing.ownerId}
                      listing={listing}
                      isOwn={Boolean(user && user.uid === listing.ownerId)}
                      isSaved={isSaved(listing.ownerId)}
                      myTraits={myTraits}
                      onOpenDetail={(item) => setDetailTarget(item)}
                      onToggleSave={handleToggleSave}
                      onShare={(item) => void handleShare(item)}
                      onContact={(item) => setContactTarget(item)}
                      onReport={(item) => setReportTarget(item)}
                      onManageOwn={() => navigate('my-listing')}
                    />
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {activeView === 'my-listing' && (
          <MyListingView
            myListing={myListing}
            loadingMyListing={loadingMyListing}
            onListingChange={handleMyListingChange}
            onNotify={notify}
            onViewFeed={() => navigate('feed')}
          />
        )}

        {activeView === 'rules' && (
          <RulesView onGoCreate={() => navigate('my-listing')} />
        )}
      </main>

      <footer className="hidden md:block border-t border-[#132A51]/[0.07] bg-white">
        <div className="mx-auto max-w-6xl px-6 py-7 flex items-center justify-between text-xs text-slate-500">
          <button
            type="button"
            onClick={() => navigate('feed')}
            className="cursor-pointer"
          >
            <BrandLogo variant="horizontal" size="sm" />
          </button>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setCalculatorOpen(true)}
              className="hover:text-[#132A51] transition-colors cursor-pointer"
            >
              Kalkulyator
            </button>
            <button
              type="button"
              onClick={() => navigate('rules')}
              className="hover:text-[#132A51] transition-colors cursor-pointer"
            >
              Qaydalar
            </button>
            <button
              type="button"
              onClick={() => navigate('my-listing')}
              className="hover:text-[#132A51] transition-colors cursor-pointer"
            >
              Elan yerləşdir
            </button>
          </div>
        </div>
      </footer>

      <MobileBottomNav
        activeView={activeView}
        onNavigate={navigate}
        hasMyListing={Boolean(myListing)}
      />

      <FilterSheet
        open={filterSheetOpen}
        filters={filters}
        matchCount={filteredListings.length}
        onChange={setFilters}
        onReset={() =>
          setFilters({
            ...DEFAULT_FILTERS,
            category: filters.category,
            onlySaved: filters.onlySaved,
            search: filters.search,
          })
        }
        onClose={() => setFilterSheetOpen(false)}
      />

      <AuthModal onNotify={notify} />

      <ListingDetailSheet
        listing={detailTarget}
        isOwn={Boolean(user && detailTarget && user.uid === detailTarget.ownerId)}
        isSaved={Boolean(detailTarget && isSaved(detailTarget.ownerId))}
        myTraits={myTraits}
        onClose={() => setDetailTarget(null)}
        onToggleSave={handleToggleSave}
        onShare={(item) => void handleShare(item)}
        onContact={(item) => setContactTarget(item)}
        onReport={(item) => setReportTarget(item)}
        onManageOwn={() => navigate('my-listing')}
      />

      <SplitCalculatorSheet
        open={calculatorOpen}
        onClose={() => setCalculatorOpen(false)}
        onApplyBudgetFilter={handleApplyCalculatorBudget}
      />

      <ContactSheet
        listing={contactTarget}
        onClose={() => setContactTarget(null)}
        onNotify={notify}
      />

      <ReportSheet
        listing={reportTarget}
        onClose={() => setReportTarget(null)}
        onReported={handleReported}
        onNotify={notify}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed left-4 right-4 sm:left-auto sm:right-6 bottom-20 md:bottom-6 z-50 sm:max-w-sm rounded-full px-5 py-3 text-sm font-medium shadow-xl flex items-center justify-between gap-3 ${
            toast.tone === 'error'
              ? 'bg-rose-600 text-white'
              : 'bg-[#132A51] text-white'
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Bildirişi bağla"
            className="text-white/70 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ErrorBoundary>
  );
}
