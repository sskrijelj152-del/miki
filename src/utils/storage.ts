import { AppState, Booking } from '../types';
import { DEFAULT_APP_STATE } from '../data/defaultData';

const STORAGE_KEY = 'autoservis_miki_srebrenik_state_v1';
const ADMIN_SESSION_KEY = 'autoservis_miki_admin_auth_v1';

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_APP_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const savedShopInfo: Partial<AppState['shopInfo']> = parsed.shopInfo || {};
    const phone =
      !savedShopInfo.phone || savedShopInfo.phone === '+387 61 234 567'
        ? DEFAULT_APP_STATE.shopInfo.phone
        : savedShopInfo.phone;
    const whatsapp =
      !savedShopInfo.whatsapp || savedShopInfo.whatsapp === '38761234567'
        ? DEFAULT_APP_STATE.shopInfo.whatsapp
        : savedShopInfo.whatsapp;
    return {
      shopInfo: {
        ...DEFAULT_APP_STATE.shopInfo,
        ...savedShopInfo,
        phone,
        whatsapp,
      },
      services:
        Array.isArray(parsed.services) && parsed.services.length > 0
          ? parsed.services
          : DEFAULT_APP_STATE.services,
      bookings: Array.isArray(parsed.bookings)
        ? parsed.bookings
        : DEFAULT_APP_STATE.bookings,
      testimonials: Array.isArray(parsed.testimonials)
        ? parsed.testimonials
        : DEFAULT_APP_STATE.testimonials,
      gallery:
        Array.isArray(parsed.gallery) && parsed.gallery.length > 0
          ? parsed.gallery
          : DEFAULT_APP_STATE.gallery,
    };
  } catch {
    return DEFAULT_APP_STATE;
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetAppState(): AppState {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
  return DEFAULT_APP_STATE;
}

export function getAdminSession(): boolean {
  try {
    return (
      window.sessionStorage.getItem(ADMIN_SESSION_KEY) === '1' ||
      window.localStorage.getItem(ADMIN_SESSION_KEY) === '1'
    );
  } catch {
    return false;
  }
}

export function setAdminSession(active: boolean, remember = false): void {
  try {
    if (active) {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
      if (remember) {
        window.localStorage.setItem(ADMIN_SESSION_KEY, '1');
      }
    } else {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
      window.localStorage.removeItem(ADMIN_SESSION_KEY);
    }
  } catch {
    // Ignore
  }
}

export function generateBookingRef(): string {
  const num = Math.floor(2100 + Math.random() * 7800);
  return `MK-${num}`;
}

export function exportBookingsToCsv(bookings: Booking[]): void {
  const headers = [
    'Broj naloga',
    'Datum prijave',
    'Ime i prezime',
    'Telefon',
    'Email',
    'Vozilo',
    'Godište',
    'Usluga',
    'Željeni termin',
    'Status',
    'Poruka klijenta',
    'Bilješka majstora',
  ];

  const escapeCsv = (val: string) =>
    `"${String(val ?? '').replace(/"/g, '""')}"`;

  const rows = bookings.map((b) =>
    [
      b.refCode,
      new Date(b.createdAt).toLocaleDateString('bs-BA'),
      b.customerName,
      b.phone,
      b.email,
      `${b.vehicleBrand} ${b.vehicleModel}`.trim(),
      b.vehicleYear,
      b.serviceTitle,
      b.preferredDate,
      b.status,
      b.message,
      b.mechanicNote,
    ]
      .map(escapeCsv)
      .join(',')
  );

  const csvContent = '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `autoservis-miki-termini-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
