import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { Booking, ServiceItem, ShopInfo } from '../types';
import { generateBookingRef } from '../utils/storage';
import { RevealBlock } from './MechanicAnimations';

interface ContactAndBookingProps {
  shopInfo: ShopInfo;
  services: ServiceItem[];
  selectedServiceId: string;
  onClearSelectedService: () => void;
  onCreateBooking: (booking: Booking) => void;
}

export function ContactAndBooking({
  shopInfo,
  services,
  selectedServiceId,
  onClearSelectedService,
  onCreateBooking,
}: ContactAndBookingProps) {
  const todayIso = new Date().toISOString().slice(0, 10);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [vehicleBrand, setVehicleBrand] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [vehicleYear, setVehicleYear] = useState('');
  const [serviceId, setServiceId] = useState(services[0]?.id || '');
  const [preferredDate, setPreferredDate] = useState(todayIso);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [pulseHighlight, setPulseHighlight] = useState(false);

  // When a user clicks "Zakaži ovu uslugu" anywhere on the site, sync & gently highlight
  useEffect(() => {
    if (selectedServiceId) {
      setServiceId(selectedServiceId);
      setConfirmedBooking(null);
      setPulseHighlight(true);
      const t = window.setTimeout(() => setPulseHighlight(false), 1400);
      return () => window.clearTimeout(t);
    }
  }, [selectedServiceId]);

  const cleanTel = shopInfo.phone.replace(/\s+/g, '');
  const cleanWa = shopInfo.whatsapp.replace(/[^\d]/g, '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (customerName.trim().length < 3) {
      setErrorMsg('Molimo unesite vaše ime i prezime.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 6) {
      setErrorMsg('Molimo unesite ispravan broj telefona za potvrdu termina.');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Email adresa nije u ispravnom formatu.');
      return;
    }
    if (!vehicleBrand.trim()) {
      setErrorMsg('Molimo unesite marku vozila (npr. VW, Audi, BMW, Škoda).');
      return;
    }

    const pickedService = services.find((s) => s.id === serviceId);
    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      refCode: generateBookingRef(),
      createdAt: new Date().toISOString(),
      customerName: customerName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      vehicleBrand: vehicleBrand.trim(),
      vehicleModel: vehicleModel.trim(),
      vehicleYear: vehicleYear.trim(),
      serviceId: pickedService?.id || 'ostalo',
      serviceTitle: pickedService?.title || 'Opći pregled / konsultacije',
      preferredDate,
      message: message.trim(),
      status: 'Na čekanju',
      mechanicNote: '',
    };

    onCreateBooking(newBooking);
    setConfirmedBooking(newBooking);
    onClearSelectedService();
    setCustomerName('');
    setPhone('');
    setEmail('');
    setVehicleBrand('');
    setVehicleModel('');
    setVehicleYear('');
    setMessage('');
  };

  return (
    <section id="kontakt" className="py-20 sm:py-24 bg-[#111419]">
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left column: Srebrenik contact details & map */}
          <RevealBlock className="lg:col-span-5 space-y-8">
            <div>
              <p className="text-sm font-medium text-[#E59A1A] mb-2">
                Kontakt i lokacija
              </p>
              <h2
                className="font-display text-4xl sm:text-5xl font-bold text-[#F3F4F6] tracking-tight leading-[1.02] mb-4"
                style={{ textWrap: 'balance' }}
              >
                Posjetite nas u Srebreniku ili zakažite poziv
              </h2>
              <p className="text-sm sm:text-base text-[#B0B7C3] leading-relaxed">
                Najbrži odgovor dobijate putem telefona ili online prijave termina.
                Svaku prijavu potvrđujemo u najkraćem roku tokom radnog vremena.
              </p>
            </div>

            <div className="space-y-5 border-t border-b border-white/10 py-6">
              <div className="flex items-start gap-4">
                <Phone className="w-5 h-5 text-[#E59A1A] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-[#9CA3AF] mb-0.5">Telefon radionice</p>
                  <a
                    href={`tel:${cleanTel}`}
                    className="font-mono-num text-lg font-semibold text-[#F3F4F6] hover:text-[#E59A1A] transition-colors"
                  >
                    {shopInfo.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <MapPin className="w-5 h-5 text-[#E59A1A] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-[#9CA3AF] mb-0.5">Adresa</p>
                  <p className="text-sm sm:text-base font-medium text-[#F3F4F6]">
                    {shopInfo.address}
                  </p>
                  <a
                    href={shopInfo.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-[#E59A1A] hover:text-[#F5AA28] mt-1.5 transition-colors"
                  >
                    Otvori navigaciju na Google Maps
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Mail className="w-5 h-5 text-[#E59A1A] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-[#9CA3AF] mb-0.5">Email</p>
                  <a
                    href={`mailto:${shopInfo.email}`}
                    className="text-sm sm:text-base font-medium text-[#F3F4F6] hover:text-[#E59A1A] transition-colors"
                  >
                    {shopInfo.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <Clock className="w-5 h-5 text-[#E59A1A] shrink-0 mt-0.5" />
                <div className="w-full max-w-xs">
                  <p className="text-xs text-[#9CA3AF] mb-2">Radno vrijeme</p>
                  <dl className="space-y-1.5 text-sm font-mono-num">
                    <div className="flex justify-between gap-4">
                      <dt className="font-sans text-[#B0B7C3]">Pon – Pet</dt>
                      <dd className="text-[#F3F4F6]">{shopInfo.hoursWeekday}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="font-sans text-[#B0B7C3]">Subota</dt>
                      <dd className="text-[#F3F4F6]">{shopInfo.hoursSaturday}</dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt className="font-sans text-[#B0B7C3]">Nedjelja</dt>
                      <dd className="text-[#9CA3AF]">{shopInfo.hoursSunday}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>

            {/* Direct messaging quick links */}
            <div className="flex flex-wrap gap-3">
              <a
                href={`https://wa.me/${cleanWa}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#F3F4F6] bg-[#181D25] hover:bg-[#222936] border border-white/15 rounded-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#E59A1A]" />
                WhatsApp poruka
              </a>
              <a
                href={`viber://chat?number=%2B${cleanWa}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#F3F4F6] bg-[#181D25] hover:bg-[#222936] border border-white/15 rounded-sm transition-colors"
              >
                <Phone className="w-4 h-4 text-[#E59A1A]" />
                Viber kontakt
              </a>
            </div>
          </RevealBlock>

          {/* Right column: Online booking form */}
          <RevealBlock delayMs={80} className="lg:col-span-7">
            <div
              className={`rounded-sm border bg-[#0D0F12] p-6 sm:p-8 transition-colors duration-300 ${
                pulseHighlight ? 'border-[#E59A1A]' : 'border-white/10'
              }`}
            >
              <div className="mb-6 pb-5 border-b border-white/10">
                <h3 className="font-display text-3xl font-bold text-[#F3F4F6] tracking-wide">
                  Online zakazivanje termina
                </h3>
                <p className="text-sm text-[#9CA3AF] mt-1">
                  Pošaljite podatke o vozilu i željenoj usluzi — prijava odmah stiže u naš admin sistem.
                </p>
              </div>

              {confirmedBooking ? (
                <div className="py-8 space-y-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-[#E59A1A] shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-display text-2xl font-bold text-[#F3F4F6]">
                        Termin je uspješno evidentiran
                      </h4>
                      <p className="text-sm text-[#B0B7C3] mt-1">
                        Hvala vam, <span className="text-[#F3F4F6] font-medium">{confirmedBooking.customerName}</span>.
                        Uskoro ćemo vas kontaktirati na broj{' '}
                        <span className="font-mono-num text-[#F3F4F6]">{confirmedBooking.phone}</span> radi konačne potvrde.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-sm bg-[#13161B] border border-white/10 p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-[#9CA3AF]">Broj naloga</p>
                      <p className="font-mono-num text-base font-semibold text-[#E59A1A]">
                        {confirmedBooking.refCode}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#9CA3AF]">Odabrana usluga</p>
                      <p className="text-[#F3F4F6] font-medium">
                        {confirmedBooking.serviceTitle}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#9CA3AF]">Vozilo</p>
                      <p className="text-[#F3F4F6]">
                        {confirmedBooking.vehicleBrand} {confirmedBooking.vehicleModel}{' '}
                        {confirmedBooking.vehicleYear && `(${confirmedBooking.vehicleYear})`}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#9CA3AF]">Željeni datum</p>
                      <p className="font-mono-num text-[#F3F4F6]">
                        {confirmedBooking.preferredDate}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setConfirmedBooking(null)}
                    className="px-5 py-2.5 text-sm font-medium text-[#0D0F12] bg-[#E59A1A] hover:bg-[#F5AA28] rounded-sm transition-colors cursor-pointer"
                  >
                    Pošalji novu prijavu
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {errorMsg && (
                    <div
                      role="alert"
                      className="rounded-sm border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="booking-name"
                        className="block text-xs font-medium text-[#D1D5DB] mb-1.5"
                      >
                        Ime i prezime *
                      </label>
                      <input
                        id="booking-name"
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="npr. Edin Hadžić"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#14181F] border border-white/15 rounded-sm text-[#F3F4F6] placeholder:text-[#6B7280] focus:border-[#E59A1A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="booking-phone"
                        className="block text-xs font-medium text-[#D1D5DB] mb-1.5"
                      >
                        Broj telefona *
                      </label>
                      <input
                        id="booking-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="061 000 000"
                        className="w-full px-3.5 py-2.5 text-sm font-mono-num bg-[#14181F] border border-white/15 rounded-sm text-[#F3F4F6] placeholder:text-[#6B7280] focus:border-[#E59A1A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label
                        htmlFor="booking-brand"
                        className="block text-xs font-medium text-[#D1D5DB] mb-1.5"
                      >
                        Marka vozila *
                      </label>
                      <input
                        id="booking-brand"
                        type="text"
                        required
                        value={vehicleBrand}
                        onChange={(e) => setVehicleBrand(e.target.value)}
                        placeholder="VW, Audi, BMW..."
                        className="w-full px-3.5 py-2.5 text-sm bg-[#14181F] border border-white/15 rounded-sm text-[#F3F4F6] placeholder:text-[#6B7280] focus:border-[#E59A1A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="booking-model"
                        className="block text-xs font-medium text-[#D1D5DB] mb-1.5"
                      >
                        Model i motor
                      </label>
                      <input
                        id="booking-model"
                        type="text"
                        value={vehicleModel}
                        onChange={(e) => setVehicleModel(e.target.value)}
                        placeholder="Golf 7 2.0 TDI"
                        className="w-full px-3.5 py-2.5 text-sm bg-[#14181F] border border-white/15 rounded-sm text-[#F3F4F6] placeholder:text-[#6B7280] focus:border-[#E59A1A] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="booking-year"
                        className="block text-xs font-medium text-[#D1D5DB] mb-1.5"
                      >
                        Godište
                      </label>
                      <input
                        id="booking-year"
                        type="text"
                        inputMode="numeric"
                        maxLength={4}
                        value={vehicleYear}
                        onChange={(e) => setVehicleYear(e.target.value.replace(/\D/g, ''))}
                        placeholder="2017"
                        className="w-full px-3.5 py-2.5 text-sm font-mono-num bg-[#14181F] border border-white/15 rounded-sm text-[#F3F4F6] placeholder:text-[#6B7280] focus:border-[#E59A1A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="booking-service"
                        className="block text-xs font-medium text-[#D1D5DB] mb-1.5"
                      >
                        Vrsta usluge
                      </label>
                      <select
                        id="booking-service"
                        value={serviceId}
                        onChange={(e) => setServiceId(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#14181F] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                      >
                        {services.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.title} ({s.priceNote})
                          </option>
                        ))}
                        <option value="ostalo">Drugi kvar / pregled po dogovoru</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="booking-date"
                        className="block text-xs font-medium text-[#D1D5DB] mb-1.5"
                      >
                        Željeni datum
                      </label>
                      <input
                        id="booking-date"
                        type="date"
                        min={todayIso}
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm font-mono-num bg-[#14181F] border border-white/15 rounded-sm text-[#F3F4F6] focus:border-[#E59A1A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-email"
                      className="block text-xs font-medium text-[#D1D5DB] mb-1.5"
                    >
                      Email (opcionalno)
                    </label>
                    <input
                      id="booking-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ime@email.ba"
                      className="w-full px-3.5 py-2.5 text-sm bg-[#14181F] border border-white/15 rounded-sm text-[#F3F4F6] placeholder:text-[#6B7280] focus:border-[#E59A1A] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="booking-message"
                      className="block text-xs font-medium text-[#D1D5DB] mb-1.5"
                    >
                      Opis kvara ili napomena
                    </label>
                    <textarea
                      id="booking-message"
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Ukratko opišite simptome, lampice na tabli ili željeno vrijeme dolaska..."
                      className="w-full px-3.5 py-2.5 text-sm bg-[#14181F] border border-white/15 rounded-sm text-[#F3F4F6] placeholder:text-[#6B7280] focus:border-[#E59A1A] focus:outline-none resize-y"
                    />
                  </div>

                  <button
                    type="submit"
                    className="torque-btn w-full sm:w-auto px-7 py-3.5 text-sm sm:text-base font-semibold text-[#0D0F12] bg-[#E59A1A] hover:bg-[#F5AA28] rounded-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E59A1A]"
                  >
                    Pošalji zahtjev za termin
                  </button>
                </form>
              )}
            </div>
          </RevealBlock>
        </div>
      </div>
    </section>
  );
}
