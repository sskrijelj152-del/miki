import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Download,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  MessageSquare,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Trash2,
  Wrench,
} from 'lucide-react';
import {
  AppState,
  Booking,
  BookingStatus,
  ServiceCategory,
  ServiceItem,
  ShopInfo,
  Testimonial,
} from '../types';
import {
  exportBookingsToCsv,
  generateBookingRef,
  getAdminSession,
  setAdminSession,
} from '../utils/storage';
import { GearAssembly } from './MechanicAnimations';

interface AdminPanelProps {
  state: AppState;
  onUpdateState: (next: AppState) => void;
  onResetAll: () => void;
  onBackToSite: () => void;
}

type AdminTab = 'termini' | 'usluge' | 'recenzije' | 'postavke';

const STATUS_OPTIONS: BookingStatus[] = [
  'Na čekanju',
  'Potvrđeno',
  'U radu',
  'Završeno',
  'Otkazano',
];

const STATUS_TEXT_COLOR: Record<BookingStatus, string> = {
  'Na čekanju': 'text-amber-400',
  Potvrđeno: 'text-sky-400',
  'U radu': 'text-[#E59A1A]',
  Završeno: 'text-emerald-400',
  Otkazano: 'text-[#9CA3AF]',
};

const SERVICE_CATEGORIES: ServiceCategory[] = [
  'Mehanika',
  'Dijagnostika',
  'Kočnice i ovjes',
  'Klima i ulje',
];

export function AdminPanel({
  state,
  onUpdateState,
  onResetAll,
  onBackToSite,
}: AdminPanelProps) {
  const [authenticated, setAuthenticated] = useState<boolean>(() =>
    getAdminSession()
  );
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [authError, setAuthError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);

  const [activeTab, setActiveTab] = useState<AdminTab>('termini');
  const [toast, setToast] = useState('');

  // Bookings filter/search state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Sve' | BookingStatus>('Sve');
  const [showNewBooking, setShowNewBooking] = useState(false);
  const [newBookingForm, setNewBookingForm] = useState({
    customerName: '',
    phone: '',
    vehicleBrand: '',
    vehicleModel: '',
    vehicleYear: '',
    serviceId: state.services[0]?.id || '',
    preferredDate: new Date().toISOString().slice(0, 10),
    message: '',
  });

  // Services form state
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [serviceForm, setServiceForm] = useState({
    title: '',
    category: 'Mehanika' as ServiceCategory,
    priceFrom: '50',
    priceNote: 'od 50 KM',
    duration: '1 sat',
    description: '',
  });

  // Testimonial form state
  const [reviewForm, setReviewForm] = useState({
    author: '',
    location: 'Srebrenik',
    vehicle: '',
    text: '',
  });

  // Shop settings draft
  const [shopDraft, setShopDraft] = useState<ShopInfo>(state.shopInfo);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setShopDraft(state.shopInfo);
  }, [state.shopInfo]);

  const showNotice = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2600);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const expected = state.shopInfo.adminPassword || 'miki 123';
    if (passwordInput.trim() === expected.trim()) {
      setAuthenticated(true);
      setAdminSession(true, rememberMe);
      setAuthError('');
      setPasswordInput('');
      setShopDraft(state.shopInfo);
    } else {
      setAuthError('Pogrešna lozinka. Pokušajte ponovo.');
      setShakeKey((k) => k + 1);
    }
  };

  const handleLogout = () => {
    setAdminSession(false);
    setAuthenticated(false);
    setPasswordInput('');
  };

  // Filtered bookings
  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.bookings.filter((b) => {
      const matchesStatus = statusFilter === 'Sve' || b.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        b.customerName.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q) ||
        b.refCode.toLowerCase().includes(q) ||
        b.vehicleBrand.toLowerCase().includes(q) ||
        b.vehicleModel.toLowerCase().includes(q) ||
        b.serviceTitle.toLowerCase().includes(q)
      );
    });
  }, [state.bookings, searchQuery, statusFilter]);

  // Real counts from bookings
  const counts = useMemo(() => {
    return {
      total: state.bookings.length,
      pending: state.bookings.filter((b) => b.status === 'Na čekanju').length,
      inProgress: state.bookings.filter((b) => b.status === 'U radu').length,
      done: state.bookings.filter((b) => b.status === 'Završeno').length,
    };
  }, [state.bookings]);

  const updateBooking = (id: string, patch: Partial<Booking>) => {
    onUpdateState({
      ...state,
      bookings: state.bookings.map((b) =>
        b.id === id ? { ...b, ...patch } : b
      ),
    });
    showNotice('Promjena na terminu je sačuvana.');
  };

  const deleteBooking = (id: string) => {
    onUpdateState({
      ...state,
      bookings: state.bookings.filter((b) => b.id !== id),
    });
    showNotice('Termin je uklonjen.');
  };

  const handleAddManualBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBookingForm.customerName.trim() || !newBookingForm.phone.trim()) {
      showNotice('Unesite ime klijenta i broj telefona.');
      return;
    }
    const srv = state.services.find((s) => s.id === newBookingForm.serviceId);
    const created: Booking = {
      id: `bk-${Date.now()}`,
      refCode: generateBookingRef(),
      createdAt: new Date().toISOString(),
      customerName: newBookingForm.customerName.trim(),
      phone: newBookingForm.phone.trim(),
      email: '',
      vehicleBrand: newBookingForm.vehicleBrand.trim() || 'Nepoznato',
      vehicleModel: newBookingForm.vehicleModel.trim(),
      vehicleYear: newBookingForm.vehicleYear.trim(),
      serviceId: srv?.id || 'ostalo',
      serviceTitle: srv?.title || 'Opći pregled',
      preferredDate: newBookingForm.preferredDate,
      message: newBookingForm.message.trim(),
      status: 'Potvrđeno',
      mechanicNote: 'Ručno uneseno u radionici',
    };
    onUpdateState({
      ...state,
      bookings: [created, ...state.bookings],
    });
    setNewBookingForm({
      customerName: '',
      phone: '',
      vehicleBrand: '',
      vehicleModel: '',
      vehicleYear: '',
      serviceId: state.services[0]?.id || '',
      preferredDate: new Date().toISOString().slice(0, 10),
      message: '',
    });
    setShowNewBooking(false);
    showNotice(`Dodan je novi nalog ${created.refCode}.`);
  };

  const handleSaveService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!serviceForm.title.trim()) {
      showNotice('Unesite naziv usluge.');
      return;
    }
    const numericPrice = Math.max(0, Number(serviceForm.priceFrom) || 0);
    if (editingServiceId) {
      onUpdateState({
        ...state,
        services: state.services.map((s) =>
          s.id === editingServiceId
            ? {
                ...s,
                title: serviceForm.title.trim(),
                category: serviceForm.category,
                priceFrom: numericPrice,
                priceNote: serviceForm.priceNote.trim() || `od ${numericPrice} KM`,
                duration: serviceForm.duration.trim() || 'Po dogovoru',
                description: serviceForm.description.trim(),
              }
            : s
        ),
      });
      setEditingServiceId(null);
      showNotice('Usluga je ažurirana na stranici.');
    } else {
      const nextCode = String(state.services.length + 1).padStart(2, '0');
      const created: ServiceItem = {
        id: `srv-${Date.now()}`,
        code: nextCode,
        title: serviceForm.title.trim(),
        category: serviceForm.category,
        priceFrom: numericPrice,
        priceNote: serviceForm.priceNote.trim() || `od ${numericPrice} KM`,
        duration: serviceForm.duration.trim() || 'Po dogovoru',
        description:
          serviceForm.description.trim() ||
          'Profesionalna ugradnja i kontrola u našoj radionici u Srebreniku.',
        featured: false,
      };
      onUpdateState({
        ...state,
        services: [...state.services, created],
      });
      showNotice('Nova usluga je dodana i vidljiva na sajtu.');
    }

    setServiceForm({
      title: '',
      category: 'Mehanika',
      priceFrom: '50',
      priceNote: 'od 50 KM',
      duration: '1 sat',
      description: '',
    });
  };

  const startEditService = (s: ServiceItem) => {
    setEditingServiceId(s.id);
    setServiceForm({
      title: s.title,
      category: s.category,
      priceFrom: String(s.priceFrom),
      priceNote: s.priceNote,
      duration: s.duration,
      description: s.description,
    });
  };

  const deleteService = (id: string) => {
    if (state.services.length <= 1) {
      showNotice('Mora postojati barem jedna aktivna usluga.');
      return;
    }
    onUpdateState({
      ...state,
      services: state.services.filter((s) => s.id !== id),
    });
    showNotice('Usluga je uklonjena.');
  };

  const handleAddTestimonial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewForm.author.trim() || !reviewForm.text.trim()) {
      showNotice('Unesite ime klijenta i tekst utiska.');
      return;
    }
    const monthNames = [
      'Januar',
      'Februar',
      'Mart',
      'April',
      'Maj',
      'Juni',
      'Juli',
      'August',
      'Septembar',
      'Oktobar',
      'Novembar',
      'Decembar',
    ];
    const now = new Date();
    const created: Testimonial = {
      id: `rev-${Date.now()}`,
      author: reviewForm.author.trim(),
      location: reviewForm.location.trim() || 'Srebrenik',
      vehicle: reviewForm.vehicle.trim() || 'Putničko vozilo',
      text: reviewForm.text.trim(),
      date: `${monthNames[now.getMonth()]} ${now.getFullYear()}`,
    };
    onUpdateState({
      ...state,
      testimonials: [created, ...state.testimonials],
    });
    setReviewForm({
      author: '',
      location: 'Srebrenik',
      vehicle: '',
      text: '',
    });
    showNotice('Recenzija je objavljena na stranici.');
  };

  const deleteTestimonial = (id: string) => {
    onUpdateState({
      ...state,
      testimonials: state.testimonials.filter((r) => r.id !== id),
    });
    showNotice('Recenzija je uklonjena.');
  };

  const handleSaveShopInfo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopDraft.adminPassword.trim()) {
      showNotice('Admin lozinka ne može biti prazna.');
      return;
    }
    onUpdateState({
      ...state,
      shopInfo: { ...shopDraft },
    });
    showNotice('Podaci radnje su uspješno sačuvani.');
  };

  // Password login gate
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#0D0F12] workshop-grid flex flex-col justify-center items-center px-5 py-12 relative overflow-hidden">
        <GearAssembly className="hidden md:block absolute -right-12 -top-8 w-80 h-64 opacity-45" />
        <GearAssembly className="hidden md:block absolute -left-16 bottom-0 w-64 h-52 opacity-25" />

        <div className="w-full max-w-md relative z-10">
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-2 text-sm text-[#9CA3AF] hover:text-[#F3F4F6] mb-6 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Nazad na početnu stranicu
          </button>

          <div
            key={shakeKey}
            className={`bg-[#13161B] border border-white/10 rounded-sm p-7 sm:p-8 ${
              authError ? 'animate-shake' : ''
            }`}
          >
            <div className="flex items-center gap-3 mb-5 pb-4 border-b border-white/10">
              <div className="w-10 h-10 rounded-sm bg-[#E59A1A]/15 border border-[#E59A1A]/35 flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5 text-[#E59A1A]" />
              </div>
              <div>
                <h1 className="font-display text-3xl font-bold text-[#F3F4F6] leading-none">
                  Admin panel
                </h1>
                <p className="text-xs text-[#9CA3AF] mt-1">
                  {state.shopInfo.name} · {state.shopInfo.city}
                </p>
              </div>
            </div>

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-medium text-[#D1D5DB] mb-1.5"
                >
                  Lozinka za pristup
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    autoFocus
                    value={passwordInput}
                    onChange={(e) => {
                      setPasswordInput(e.target.value);
                      setAuthError('');
                    }}
                    placeholder="Unesite lozinku"
                    className="w-full pl-3.5 pr-11 py-3 text-sm bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] placeholder:text-[#6B7280] focus:border-[#E59A1A] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-[#9CA3AF] hover:text-[#F3F4F6] cursor-pointer"
                    aria-label={showPassword ? 'Sakrij lozinku' : 'Prikaži lozinku'}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-[#B0B7C3] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="accent-[#E59A1A] w-4 h-4 rounded-sm"
                />
                Zapamti prijavu na ovom uređaju
              </label>

              {authError && (
                <p role="alert" className="text-sm text-red-400">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                className="torque-btn w-full py-3 text-sm font-semibold text-[#0D0F12] bg-[#E59A1A] hover:bg-[#F5AA28] rounded-sm transition-colors cursor-pointer"
              >
                Otključaj admin panel
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  // Authenticated Admin Workspace
  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'termini', label: 'Termini i upiti', icon: <Calendar className="w-4 h-4" /> },
    { id: 'usluge', label: 'Usluge i cijene', icon: <Wrench className="w-4 h-4" /> },
    { id: 'recenzije', label: 'Recenzije', icon: <MessageSquare className="w-4 h-4" /> },
    { id: 'postavke', label: 'Podaci radnje', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#0D0F12] text-[#F3F4F6] flex flex-col lg:flex-row">
      {/* Sidebar navigation */}
      <aside className="lg:w-64 bg-[#111419] border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col shrink-0">
        <div className="p-5 border-b border-white/10 flex items-center justify-between lg:block">
          <div>
            <p className="font-display text-2xl font-bold text-[#F3F4F6] tracking-wide">
              {state.shopInfo.name}
            </p>
            <p className="text-xs text-[#9CA3AF] mt-0.5">Upravljanje radionicom</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="lg:hidden inline-flex items-center gap-1.5 text-xs text-[#9CA3AF] hover:text-[#F3F4F6] px-3 py-2 border border-white/10 rounded-sm cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Odjava
          </button>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#E59A1A] text-[#0D0F12]'
                    : 'text-[#B0B7C3] hover:text-[#F3F4F6] hover:bg-white/[0.04]'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:flex flex-col gap-2 mt-auto p-4 border-t border-white/10">
          <button
            type="button"
            onClick={onBackToSite}
            className="flex items-center gap-2 px-3 py-2 text-sm text-[#D1D5DB] hover:text-[#E59A1A] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Otvori javnu stranicu
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 text-sm text-[#9CA3AF] hover:text-red-300 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Odjavi se
          </button>
        </div>
      </aside>

      {/* Main admin content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top bar */}
        <header className="h-16 px-5 sm:px-8 border-b border-white/10 bg-[#0D0F12] flex items-center justify-between gap-4">
          <div className="text-sm text-[#9CA3AF] truncate">
            <span>Admin</span>
            <span className="mx-2">/</span>
            <span className="text-[#F3F4F6] font-medium">
              {navItems.find((n) => n.id === activeTab)?.label}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onBackToSite}
              className="lg:hidden px-3 py-1.5 text-xs font-medium text-[#D1D5DB] border border-white/15 rounded-sm hover:border-[#E59A1A] whitespace-nowrap cursor-pointer"
            >
              Javni sajt
            </button>
            {activeTab === 'termini' && (
              <button
                type="button"
                onClick={() => exportBookingsToCsv(state.bookings)}
                className="inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#F3F4F6] bg-[#181D25] hover:bg-[#222936] border border-white/15 rounded-sm transition-colors whitespace-nowrap cursor-pointer"
              >
                <Download className="w-4 h-4 text-[#E59A1A]" />
                Izvezi CSV
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-[1160px] w-full">
          {toast && (
            <div
              role="status"
              className="mb-6 rounded-sm border border-[#E59A1A]/50 bg-[#E59A1A]/10 px-4 py-3 text-sm text-[#FDE68A]"
            >
              {toast}
            </div>
          )}

          {/* TAB 1: TERMINI I UPITI */}
          {activeTab === 'termini' && (
            <div className="space-y-6">
              {/* Summary row */}
              <div className="grid grid-cols-2 lg:grid-cols-4 border border-white/10 bg-[#111419] divide-y lg:divide-y-0 lg:divide-x divide-white/10 rounded-sm">
                <div className="p-5">
                  <p className="text-xs text-[#9CA3AF]">Ukupno naloga</p>
                  <p className="font-mono-num text-3xl font-semibold text-[#F3F4F6] mt-1">
                    {counts.total}
                  </p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#9CA3AF]">Na čekanju</p>
                  <p className="font-mono-num text-3xl font-semibold text-amber-400 mt-1">
                    {counts.pending}
                  </p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#9CA3AF]">U radu</p>
                  <p className="font-mono-num text-3xl font-semibold text-[#E59A1A] mt-1">
                    {counts.inProgress}
                  </p>
                </div>
                <div className="p-5">
                  <p className="text-xs text-[#9CA3AF]">Završeno</p>
                  <p className="font-mono-num text-3xl font-semibold text-emerald-400 mt-1">
                    {counts.done}
                  </p>
                </div>
              </div>

              {/* Filter & search toolbar */}
              <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Pretraži po imenu, telefonu, vozilu ili nalogu..."
                    className="w-full pl-9 pr-3 py-2 text-sm bg-[#13161B] border border-white/15 rounded-sm text-[#F3F4F6] placeholder:text-[#6B7280] focus:border-[#E59A1A] focus:outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Filtriraj po statusu"
                    value={statusFilter}
                    onChange={(e) =>
                      setStatusFilter(e.target.value as 'Sve' | BookingStatus)
                    }
                    className="px-3 py-2 text-sm bg-[#13161B] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                  >
                    <option value="Sve">Svi statusi</option>
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => setShowNewBooking((prev) => !prev)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-[#0D0F12] bg-[#E59A1A] hover:bg-[#F5AA28] rounded-sm transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Novi termin
                  </button>
                </div>
              </div>

              {/* Manual walk-in booking form */}
              {showNewBooking && (
                <form
                  onSubmit={handleAddManualBooking}
                  className="bg-[#13161B] border border-[#E59A1A]/40 rounded-sm p-5 space-y-4"
                >
                  <h2 className="font-display text-2xl font-bold text-[#F3F4F6]">
                    Ručni unos termina (telefon ili dolazak u radnju)
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Ime i prezime *"
                      value={newBookingForm.customerName}
                      onChange={(e) =>
                        setNewBookingForm({ ...newBookingForm, customerName: e.target.value })
                      }
                      className="px-3 py-2 text-sm bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Telefon *"
                      value={newBookingForm.phone}
                      onChange={(e) =>
                        setNewBookingForm({ ...newBookingForm, phone: e.target.value })
                      }
                      className="px-3 py-2 text-sm font-mono-num bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Marka vozila"
                      value={newBookingForm.vehicleBrand}
                      onChange={(e) =>
                        setNewBookingForm({ ...newBookingForm, vehicleBrand: e.target.value })
                      }
                      className="px-3 py-2 text-sm bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Model (npr. Golf 7)"
                      value={newBookingForm.vehicleModel}
                      onChange={(e) =>
                        setNewBookingForm({ ...newBookingForm, vehicleModel: e.target.value })
                      }
                      className="px-3 py-2 text-sm bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <select
                      value={newBookingForm.serviceId}
                      onChange={(e) =>
                        setNewBookingForm({ ...newBookingForm, serviceId: e.target.value })
                      }
                      className="px-3 py-2 text-sm bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                    >
                      {state.services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title}
                        </option>
                      ))}
                    </select>
                    <input
                      type="date"
                      value={newBookingForm.preferredDate}
                      onChange={(e) =>
                        setNewBookingForm({ ...newBookingForm, preferredDate: e.target.value })
                      }
                      className="px-3 py-2 text-sm font-mono-num bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Kratka napomena"
                      value={newBookingForm.message}
                      onChange={(e) =>
                        setNewBookingForm({ ...newBookingForm, message: e.target.value })
                      }
                      className="px-3 py-2 text-sm bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="px-4 py-2 text-sm font-semibold text-[#0D0F12] bg-[#E59A1A] hover:bg-[#F5AA28] rounded-sm cursor-pointer"
                    >
                      Sačuvaj termin
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowNewBooking(false)}
                      className="px-4 py-2 text-sm text-[#B0B7C3] hover:text-[#F3F4F6] border border-white/15 rounded-sm cursor-pointer"
                    >
                      Otkaži
                    </button>
                  </div>
                </form>
              )}

              {/* Bookings list */}
              {filteredBookings.length === 0 ? (
                <div className="border border-white/10 bg-[#13161B] rounded-sm p-10 text-center">
                  <p className="text-sm text-[#B0B7C3] mb-3">
                    Nema pronađenih termina za odabrani filter.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('Sve');
                    }}
                    className="px-4 py-2 text-sm text-[#E59A1A] border border-[#E59A1A]/40 rounded-sm hover:bg-[#E59A1A]/10 cursor-pointer"
                  >
                    Prikaži sve termine
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-white/10 border border-white/10 bg-[#13161B] rounded-sm">
                  {filteredBookings.map((booking) => (
                    <div key={booking.id} className="p-5 space-y-4">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-[#9CA3AF] mb-1">
                            <span className="font-mono-num text-[#E59A1A] font-medium">
                              {booking.refCode}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-num">
                              Termin: {booking.preferredDate}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className={STATUS_TEXT_COLOR[booking.status]}>
                              {booking.status}
                            </span>
                          </div>
                          <h3 className="text-lg font-semibold text-[#F3F4F6]">
                            {booking.customerName}{' '}
                            <span className="font-mono-num text-sm font-normal text-[#B0B7C3] ml-2">
                              {booking.phone}
                            </span>
                          </h3>
                          <p className="text-sm text-[#D1D5DB] mt-0.5">
                            {booking.vehicleBrand} {booking.vehicleModel}{' '}
                            {booking.vehicleYear && `(${booking.vehicleYear})`} ·{' '}
                            <span className="text-[#9CA3AF]">
                              {booking.serviceTitle}
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            aria-label={`Promijeni status za ${booking.customerName}`}
                            value={booking.status}
                            onChange={(e) =>
                              updateBooking(booking.id, {
                                status: e.target.value as BookingStatus,
                              })
                            }
                            className="px-3 py-2 text-xs sm:text-sm bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                          >
                            {STATUS_OPTIONS.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() => deleteBooking(booking.id)}
                            className="p-2 text-[#9CA3AF] hover:text-red-400 border border-white/10 rounded-sm transition-colors cursor-pointer"
                            aria-label={`Obriši termin ${booking.refCode}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {booking.message && (
                        <p className="text-sm text-[#B0B7C3] bg-[#0D0F12] border border-white/[0.06] px-3.5 py-2.5 rounded-sm">
                          Klijent: {booking.message}
                        </p>
                      )}

                      <div>
                        <label
                          htmlFor={`note-${booking.id}`}
                          className="block text-xs text-[#9CA3AF] mb-1"
                        >
                          Bilješka majstora (dijelovi, cijena, status)
                        </label>
                        <input
                          id={`note-${booking.id}`}
                          type="text"
                          value={booking.mechanicNote}
                          onChange={(e) =>
                            onUpdateState({
                              ...state,
                              bookings: state.bookings.map((b) =>
                                b.id === booking.id
                                  ? { ...b, mechanicNote: e.target.value }
                                  : b
                              ),
                            })
                          }
                          placeholder="Dodajte internu napomenu..."
                          className="w-full px-3 py-2 text-sm bg-[#0D0F12] border border-white/10 rounded-sm text-[#F3F4F6] placeholder:text-[#6B7280] focus:border-[#E59A1A] focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: USLUGE I CIJENE */}
          {activeTab === 'usluge' && (
            <div className="space-y-8">
              <form
                onSubmit={handleSaveService}
                className="bg-[#13161B] border border-white/10 rounded-sm p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-2xl font-bold text-[#F3F4F6]">
                    {editingServiceId ? 'Uredi postojeću uslugu' : 'Dodaj novu uslugu'}
                  </h2>
                  {editingServiceId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingServiceId(null);
                        setServiceForm({
                          title: '',
                          category: 'Mehanika',
                          priceFrom: '50',
                          priceNote: 'od 50 KM',
                          duration: '1 sat',
                          description: '',
                        });
                      }}
                      className="text-xs text-[#9CA3AF] hover:text-[#F3F4F6] cursor-pointer"
                    >
                      Odustani od izmjene
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Naziv usluge *"
                    value={serviceForm.title}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, title: e.target.value })
                    }
                    className="sm:col-span-2 px-3 py-2.5 text-sm bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                  />
                  <select
                    value={serviceForm.category}
                    onChange={(e) =>
                      setServiceForm({
                        ...serviceForm,
                        category: e.target.value as ServiceCategory,
                      })
                    }
                    className="px-3 py-2.5 text-sm bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                  >
                    {SERVICE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Prikaz cijene (npr. od 80 KM)"
                    value={serviceForm.priceNote}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, priceNote: e.target.value })
                    }
                    className="px-3 py-2.5 text-sm font-mono-num bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    placeholder="Trajanje (npr. 1 – 2 sata)"
                    value={serviceForm.duration}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, duration: e.target.value })
                    }
                    className="px-3 py-2.5 text-sm bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Kratak opis radova"
                    value={serviceForm.description}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, description: e.target.value })
                    }
                    className="sm:col-span-2 px-3 py-2.5 text-sm bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-semibold text-[#0D0F12] bg-[#E59A1A] hover:bg-[#F5AA28] rounded-sm transition-colors cursor-pointer"
                >
                  {editingServiceId ? 'Sačuvaj izmjene' : 'Dodaj uslugu na sajt'}
                </button>
              </form>

              <div className="border border-white/10 bg-[#13161B] rounded-sm divide-y divide-white/10">
                {state.services.map((srv) => (
                  <div
                    key={srv.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-[#9CA3AF]">
                        <span className="font-mono-num text-[#E59A1A]">
                          {srv.code}
                        </span>{' '}
                        · {srv.category} · {srv.duration}
                      </p>
                      <h3 className="text-base font-semibold text-[#F3F4F6] mt-0.5">
                        {srv.title}
                      </h3>
                      <p className="text-xs text-[#B0B7C3] mt-1 line-clamp-2">
                        {srv.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono-num text-base font-semibold text-[#F3F4F6] mr-2">
                        {srv.priceNote}
                      </span>
                      <button
                        type="button"
                        onClick={() => startEditService(srv)}
                        className="px-3 py-1.5 text-xs font-medium text-[#D1D5DB] border border-white/15 rounded-sm hover:border-[#E59A1A] cursor-pointer"
                      >
                        Uredi
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteService(srv.id)}
                        className="p-2 text-[#9CA3AF] hover:text-red-400 border border-white/10 rounded-sm cursor-pointer"
                        aria-label={`Obriši uslugu ${srv.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: RECENZIJE */}
          {activeTab === 'recenzije' && (
            <div className="space-y-8">
              <form
                onSubmit={handleAddTestimonial}
                className="bg-[#13161B] border border-white/10 rounded-sm p-6 space-y-4"
              >
                <h2 className="font-display text-2xl font-bold text-[#F3F4F6]">
                  Dodaj iskustvo klijenta
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Ime i prezime *"
                    value={reviewForm.author}
                    onChange={(e) =>
                      setReviewForm({ ...reviewForm, author: e.target.value })
                    }
                    className="px-3 py-2.5 text-sm bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Mjesto (npr. Srebrenik)"
                    value={reviewForm.location}
                    onChange={(e) =>
                      setReviewForm({ ...reviewForm, location: e.target.value })
                    }
                    className="px-3 py-2.5 text-sm bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Vozilo (npr. Audi A4 2.0 TDI)"
                    value={reviewForm.vehicle}
                    onChange={(e) =>
                      setReviewForm({ ...reviewForm, vehicle: e.target.value })
                    }
                    className="px-3 py-2.5 text-sm bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  placeholder="Tekst recenzije..."
                  value={reviewForm.text}
                  onChange={(e) =>
                    setReviewForm({ ...reviewForm, text: e.target.value })
                  }
                  className="w-full px-3 py-2.5 text-sm bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-semibold text-[#0D0F12] bg-[#E59A1A] hover:bg-[#F5AA28] rounded-sm cursor-pointer"
                >
                  Objavi recenziju
                </button>
              </form>

              <div className="divide-y divide-white/10 border border-white/10 bg-[#13161B] rounded-sm">
                {state.testimonials.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-5 flex flex-col sm:flex-row justify-between gap-4"
                  >
                    <div>
                      <p className="text-sm text-[#E5E7EB] leading-relaxed mb-2">
                        “{rev.text}”
                      </p>
                      <p className="text-xs text-[#9CA3AF]">
                        <span className="text-[#F3F4F6] font-medium">
                          {rev.author}
                        </span>{' '}
                        · {rev.location} · {rev.vehicle} · {rev.date}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteTestimonial(rev.id)}
                      className="self-start p-2 text-[#9CA3AF] hover:text-red-400 border border-white/10 rounded-sm cursor-pointer"
                      aria-label={`Obriši recenziju ${rev.author}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: PODACI RADNJE */}
          {activeTab === 'postavke' && (
            <form
              onSubmit={handleSaveShopInfo}
              className="bg-[#13161B] border border-white/10 rounded-sm p-6 space-y-6 max-w-3xl"
            >
              <div>
                <h2 className="font-display text-3xl font-bold text-[#F3F4F6]">
                  Osnovni podaci i kontakt informacije
                </h2>
                <p className="text-sm text-[#9CA3AF] mt-1">
                  Sve izmjene se odmah prikazuju na javnoj stranici i u sekciji za kontakt.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[#D1D5DB] mb-1">
                    Naziv servisa
                  </label>
                  <input
                    type="text"
                    value={shopDraft.name}
                    onChange={(e) =>
                      setShopDraft({ ...shopDraft, name: e.target.value })
                    }
                    className="w-full px-3 py-2.5 text-sm bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#D1D5DB] mb-1">
                    Grad
                  </label>
                  <input
                    type="text"
                    value={shopDraft.city}
                    onChange={(e) =>
                      setShopDraft({ ...shopDraft, city: e.target.value })
                    }
                    className="w-full px-3 py-2.5 text-sm bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#D1D5DB] mb-1">
                    Adresa radionice
                  </label>
                  <input
                    type="text"
                    value={shopDraft.address}
                    onChange={(e) =>
                      setShopDraft({ ...shopDraft, address: e.target.value })
                    }
                    className="w-full px-3 py-2.5 text-sm bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#D1D5DB] mb-1">
                    Telefon
                  </label>
                  <input
                    type="text"
                    value={shopDraft.phone}
                    onChange={(e) =>
                      setShopDraft({ ...shopDraft, phone: e.target.value })
                    }
                    className="w-full px-3 py-2.5 text-sm font-mono-num bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#D1D5DB] mb-1">
                    WhatsApp / Viber broj (bez + i razmaka)
                  </label>
                  <input
                    type="text"
                    value={shopDraft.whatsapp}
                    onChange={(e) =>
                      setShopDraft({ ...shopDraft, whatsapp: e.target.value })
                    }
                    className="w-full px-3 py-2.5 text-sm font-mono-num bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#D1D5DB] mb-1">
                    Email adresa
                  </label>
                  <input
                    type="email"
                    value={shopDraft.email}
                    onChange={(e) =>
                      setShopDraft({ ...shopDraft, email: e.target.value })
                    }
                    className="w-full px-3 py-2.5 text-sm bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#D1D5DB] mb-1">
                    Google Maps link
                  </label>
                  <input
                    type="url"
                    value={shopDraft.mapsUrl}
                    onChange={(e) =>
                      setShopDraft({ ...shopDraft, mapsUrl: e.target.value })
                    }
                    className="w-full px-3 py-2.5 text-sm bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-white/10 pt-5">
                <div>
                  <label className="block text-xs text-[#D1D5DB] mb-1">
                    Pon – Pet
                  </label>
                  <input
                    type="text"
                    value={shopDraft.hoursWeekday}
                    onChange={(e) =>
                      setShopDraft({ ...shopDraft, hoursWeekday: e.target.value })
                    }
                    className="w-full px-3 py-2.5 text-sm font-mono-num bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#D1D5DB] mb-1">
                    Subota
                  </label>
                  <input
                    type="text"
                    value={shopDraft.hoursSaturday}
                    onChange={(e) =>
                      setShopDraft({ ...shopDraft, hoursSaturday: e.target.value })
                    }
                    className="w-full px-3 py-2.5 text-sm font-mono-num bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#D1D5DB] mb-1">
                    Nedjelja
                  </label>
                  <input
                    type="text"
                    value={shopDraft.hoursSunday}
                    onChange={(e) =>
                      setShopDraft({ ...shopDraft, hoursSunday: e.target.value })
                    }
                    className="w-full px-3 py-2.5 text-sm font-mono-num bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                  />
                </div>
              </div>

              <div className="border-t border-white/10 pt-5 space-y-3">
                <label className="flex items-center gap-2.5 text-sm text-[#D1D5DB] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shopDraft.announcementEnabled}
                    onChange={(e) =>
                      setShopDraft({
                        ...shopDraft,
                        announcementEnabled: e.target.checked,
                      })
                    }
                    className="accent-[#E59A1A] w-4 h-4"
                  />
                  Prikaži obavještenje na vrhu stranice
                </label>
                <input
                  type="text"
                  value={shopDraft.announcement}
                  onChange={(e) =>
                    setShopDraft({ ...shopDraft, announcement: e.target.value })
                  }
                  placeholder="Tekst akcije ili obavještenja..."
                  className="w-full px-3 py-2.5 text-sm bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                />
              </div>

              <div className="border-t border-white/10 pt-5">
                <label className="block text-xs text-[#D1D5DB] mb-1">
                  Admin lozinka
                </label>
                <input
                  type="text"
                  value={shopDraft.adminPassword}
                  onChange={(e) =>
                    setShopDraft({ ...shopDraft, adminPassword: e.target.value })
                  }
                  className="w-full max-w-xs px-3 py-2.5 text-sm font-mono-num bg-[#0D0F12] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/10">
                <button
                  type="submit"
                  className="px-6 py-3 text-sm font-semibold text-[#0D0F12] bg-[#E59A1A] hover:bg-[#F5AA28] rounded-sm transition-colors cursor-pointer"
                >
                  Sačuvaj sve podatke
                </button>

                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex items-center gap-2 text-xs text-[#9CA3AF] hover:text-red-300 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Vrati početne podatke
                  </button>
                ) : (
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-red-300">Sigurno resetovati?</span>
                    <button
                      type="button"
                      onClick={() => {
                        onResetAll();
                        setConfirmReset(false);
                        showNotice('Vraćeni su početni podaci.');
                      }}
                      className="px-3 py-1.5 bg-red-600 text-white rounded-sm cursor-pointer"
                    >
                      Da, resetuj
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="px-3 py-1.5 border border-white/20 text-[#D1D5DB] rounded-sm cursor-pointer"
                    >
                      Ne
                    </button>
                  </div>
                )}
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
