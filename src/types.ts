export type ServiceCategory =
  | 'Mehanika'
  | 'Dijagnostika'
  | 'Kočnice i ovjes'
  | 'Klima i ulje';

export type BookingStatus =
  | 'Na čekanju'
  | 'Potvrđeno'
  | 'U radu'
  | 'Završeno'
  | 'Otkazano';

export interface ShopInfo {
  name: string;
  city: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  hoursWeekday: string;
  hoursSaturday: string;
  hoursSunday: string;
  mapsUrl: string;
  announcement: string;
  announcementEnabled: boolean;
  experienceYears: string;
  completedJobs: string;
  warrantyMonths: string;
  adminPassword: string;
}

export interface ServiceItem {
  id: string;
  code: string;
  title: string;
  category: ServiceCategory;
  description: string;
  priceFrom: number;
  priceNote: string;
  duration: string;
  featured: boolean;
  imageUrl?: string;
}

export interface Booking {
  id: string;
  refCode: string;
  createdAt: string;
  customerName: string;
  phone: string;
  email: string;
  vehicleBrand: string;
  vehicleModel: string;
  vehicleYear: string;
  serviceId: string;
  serviceTitle: string;
  preferredDate: string;
  message: string;
  status: BookingStatus;
  mechanicNote: string;
}

export interface Testimonial {
  id: string;
  author: string;
  location: string;
  vehicle: string;
  text: string;
  date: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  imageUrl: string;
  durationLabel: string;
}

export interface AppState {
  shopInfo: ShopInfo;
  services: ServiceItem[];
  bookings: Booking[];
  testimonials: Testimonial[];
  gallery: GalleryItem[];
}
