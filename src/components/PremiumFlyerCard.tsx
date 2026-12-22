import React from 'react';
import { motion } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Check,
  ShieldCheck,
  Code2,
  Briefcase,
  Phone,
  Mail,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import { FlyerData, FlyerTheme, FlyerFormat } from '../types';
import {
  getWhatsAppUrl,
  ANAHI_PHONE_FORMATTED,
  ENZO_PHONE_FORMATTED,
} from '../lib/whatsapp';
import brandLogo from '../assets/logo_brand.webp';
import sistemaLaptopImg from '../assets/sistema_gastronomico_laptop.webp';
import posGastronomicoImg from '../assets/pos_gastronomico.webp';
import ciberdelitosImg from '../assets/ciberdelitos_asesoria.webp';

interface PremiumFlyerCardProps {
  flyerData: FlyerData;
  theme?: FlyerTheme;
  format?: FlyerFormat;
  onNavigateToPortfolio?: () => void;
  onNavigateToCalculator?: () => void;
}

interface RealisticThemeTokens {
  outerBg: string;
  outerBorder: string;
  paperRule: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  accentText: string;
  accentBg: string;
  accentOnBg: string;
  pillBg: string;
  pillBorder: string;
  pillText: string;
  cardBg: string;
  cardBorder: string;
  subtleStripBg: string;
  qrFrameBorder: string;
}

function getRealisticTheme(theme: FlyerTheme): RealisticThemeTokens {
  switch (theme) {
    case 'ruby-red':
      return {
        outerBg: 'bg-gradient-to-br from-[#1C0A11] via-[#15070C] to-[#0E0408]',
        outerBorder: 'border-[#7F1D3A]/70 shadow-2xl',
        paperRule: 'border-[#7F1D3A]/35',
        textPrimary: 'text-[#FAF5F6]',
        textSecondary: 'text-[#E7D4D9]',
        textMuted: 'text-[#BFA3AB]',
        accentText: 'text-[#F4A8B8]',
        accentBg: 'bg-[#9F1239]',
        accentOnBg: 'text-white',
        pillBg: 'bg-[#3B0D1D]',
        pillBorder: 'border-[#9F1239]/60',
        pillText: 'text-[#FECDD3]',
        cardBg: 'bg-[#240D16]/90',
        cardBorder: 'border-[#691830]/55',
        subtleStripBg: 'bg-[#2B0F1A]/85',
        qrFrameBorder: 'border-[#9F1239]',
      };
    case 'modern-emerald':
      return {
        outerBg: 'bg-gradient-to-br from-[#071F18] via-[#051812] to-[#03100C]',
        outerBorder: 'border-emerald-700/60 shadow-2xl',
        paperRule: 'border-emerald-800/45',
        textPrimary: 'text-[#F2FBF7]',
        textSecondary: 'text-[#C6E8DA]',
        textMuted: 'text-[#8ABBA7]',
        accentText: 'text-emerald-300',
        accentBg: 'bg-emerald-600',
        accentOnBg: 'text-[#03150F]',
        pillBg: 'bg-emerald-950/90',
        pillBorder: 'border-emerald-600/50',
        pillText: 'text-emerald-200',
        cardBg: 'bg-[#0A2920]/90',
        cardBorder: 'border-emerald-800/55',
        subtleStripBg: 'bg-[#0D3327]/85',
        qrFrameBorder: 'border-emerald-600',
      };
    case 'clean-corporate':
      return {
        outerBg: 'bg-gradient-to-br from-[#0F172A] via-[#0B1120] to-[#060A14]',
        outerBorder: 'border-slate-600/70 shadow-2xl',
        paperRule: 'border-slate-700/60',
        textPrimary: 'text-slate-50',
        textSecondary: 'text-slate-300',
        textMuted: 'text-slate-400',
        accentText: 'text-amber-400',
        accentBg: 'bg-amber-500',
        accentOnBg: 'text-slate-950',
        pillBg: 'bg-slate-800/95',
        pillBorder: 'border-slate-600',
        pillText: 'text-amber-300',
        cardBg: 'bg-slate-900/90',
        cardBorder: 'border-slate-700/80',
        subtleStripBg: 'bg-slate-800/80',
        qrFrameBorder: 'border-amber-500',
      };
    case 'modern-vintage':
    default:
      return {
        outerBg: 'bg-gradient-to-b from-[#FCF9F8] via-[#FAF6F3] to-[#F3EDE8]',
        outerBorder: 'border-stone-300 shadow-2xl',
        paperRule: 'border-stone-300/90',
        textPrimary: 'text-[#1E1B1B]',
        textSecondary: 'text-[#44403C]',
        textMuted: 'text-[#78716C]',
        accentText: 'text-[#4A5D4A]',
        accentBg: 'bg-[#4A5D4A]',
        accentOnBg: 'text-white',
        pillBg: 'bg-[#4A5D4A]/10',
        pillBorder: 'border-[#4A5D4A]/25',
        pillText: 'text-[#3B4B3B]',
        cardBg: 'bg-white',
        cardBorder: 'border-stone-200/95',
        subtleStripBg: 'bg-[#EFEAE4]/90',
        qrFrameBorder: 'border-[#4A5D4A]',
      };
  }
}

export const PremiumFlyerCard: React.FC<PremiumFlyerCardProps> = ({
  flyerData,
  theme = 'modern-vintage',
  format = 'horizontal-banner',
  onNavigateToPortfolio,
}) => {
  const t = getRealisticTheme(theme);
  const qrTarget =
    flyerData.qrUrl ||
    getWhatsAppUrl(flyerData.whatsappMessage || 'Hola Anahí y Enzo! Quisiera hacer una consulta.');

  // Clean accidental loud emojis from legacy stored localStorage values so the flyer stays sober & realistic
  const cleanText = (val?: string) =>
    (val || '')
      .replace(/[🔥🚀⚡👨‍💻]+/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();

  // ================= COMPACT EXECUTIVE BUSINESS CARD (1.75:1) =================
  if (format === 'business-card') {
    return (
      <div className="flex justify-center items-center py-2">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`printable-flyer relative overflow-hidden rounded-2xl border p-6 sm:p-7 w-full max-w-xl aspect-[1.75/1] flex flex-col justify-between ${t.outerBg} ${t.outerBorder}`}
        >
          {/* Top bar */}
          <div className={`flex items-center justify-between pb-3.5 border-b ${t.paperRule}`}>
            <div className="flex items-center gap-3">
              <img
                src={brandLogo}
                alt="Río Cuarto Web"
                className="w-11 h-11 rounded-xl object-cover border border-stone-300/60 shadow-sm"
              />
              <div>
                <h2 className={`font-editorial text-xl font-bold tracking-tight leading-none ${t.textPrimary}`}>
                  {cleanText(flyerData.developerName) || 'Río Cuarto Web'}
                </h2>
                <p className={`text-[10px] font-bold uppercase tracking-wider mt-1 ${t.accentText}`}>
                  Software a Medida · Ciberdelitos · Asesoramiento IT
                </p>
              </div>
            </div>
            <span className={`text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border ${t.pillBg} ${t.pillBorder} ${t.pillText}`}>
              Río Cuarto · Argentina
            </span>
          </div>

          {/* Center body + QR */}
          <div className="grid grid-cols-12 gap-4 items-center my-2">
            <div className="col-span-8 space-y-2">
              <p className={`font-editorial text-sm sm:text-base font-bold leading-snug ${t.textPrimary}`}>
                {cleanText(flyerData.hookTitle) || 'Ingeniería de Software, Ciberseguridad & Consultoría Digital'}
              </p>
              <ul className={`space-y-1 text-[11px] ${t.textSecondary}`}>
                <li className="flex items-center gap-1.5">
                  <Check className={`w-3.5 h-3.5 shrink-0 ${t.accentText}`} />
                  <span>Sistemas POS, Stock, Webs Comerciales y Facturación ARCA</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className={`w-3.5 h-3.5 shrink-0 ${t.accentText}`} />
                  <span>Investigación de Ciberdelitos, Estafas Virtuales y Evidencia Digital</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check className={`w-3.5 h-3.5 shrink-0 ${t.accentText}`} />
                  <span>Asesoramiento Tecnológico y Auditoría de Ciberseguridad</span>
                </li>
              </ul>
            </div>

            <div className="col-span-4 flex flex-col items-center">
              <div className={`bg-white p-2 rounded-xl border-2 shadow-md ${t.qrFrameBorder}`}>
                <QRCodeSVG value={qrTarget} size={86} level="H" />
              </div>
              <span className={`text-[8px] font-bold uppercase tracking-widest mt-1 ${t.textMuted}`}>
                Escaneá · Contacto
              </span>
            </div>
          </div>

          {/* Bottom credentials */}
          <div className={`pt-2.5 border-t ${t.paperRule} flex flex-wrap items-center justify-between gap-2 text-[10px] ${t.textSecondary}`}>
            <span className="font-bold">
              Anahí Gilardi: {ANAHI_PHONE_FORMATTED} · Enzo Girardi: {ENZO_PHONE_FORMATTED}
            </span>
            <span className={`font-mono ${t.accentText}`}>riocuarto-web-chi.vercel.app</span>
          </div>
        </motion.div>
      </div>
    );
  }

  // ================= EDITORIAL POSTER / POST / BANNER =================
  const isStory = format === 'poster-story';
  const isSquare = format === 'square-post';

  const containerClass = isStory
    ? 'max-w-[440px] w-full'
    : isSquare
      ? 'max-w-[580px] w-full'
      : 'max-w-4xl w-full';

  const displayedServices = (flyerData.mainServices || []).slice(0, isStory ? 6 : 6);

  return (
    <div className="flex justify-center items-center py-2 print:p-0 print:m-0">
      <motion.div
        initial={{ opacity: 0, scale: 0.99 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className={`printable-flyer relative overflow-hidden rounded-[24px] border p-6 sm:p-8 font-montserrat ${t.outerBg} ${t.outerBorder} ${containerClass}`}
      >
        {/* Inner editorial frame line */}
        <div className={`space-y-5`}>
          {/* 1. Masthead / Studio Header */}
          <div className={`flex flex-wrap items-center justify-between gap-3 pb-4 border-b ${t.paperRule}`}>
            <div className="flex items-center gap-3">
              <img
                src={brandLogo}
                alt="Logo Río Cuarto Web"
                className="w-12 h-12 rounded-xl object-cover border border-stone-300/70 shadow-sm shrink-0"
              />
              <div>
                <div className="flex items-center gap-2">
                  <h2 className={`font-editorial text-2xl sm:text-3xl font-bold tracking-tight leading-none ${t.textPrimary}`}>
                    {cleanText(flyerData.developerName) || 'Río Cuarto Web'}
                  </h2>
                </div>
                <p className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.12em] mt-1 ${t.accentText}`}>
                  Anahí Gilardi &amp; Enzo Girardi · Especialistas en Software &amp; Ciberseguridad
                </p>
              </div>
            </div>

            <div className="flex flex-col items-start sm:items-end gap-1">
              <span className={`text-[9px] font-bold uppercase tracking-[0.16em] px-3 py-1 rounded-full border ${t.pillBg} ${t.pillBorder} ${t.pillText}`}>
                {cleanText(flyerData.promoBadge) || 'ESTUDIO TECNOLÓGICO & CONSULTORÍA'}
              </span>
              <span className={`text-[10px] flex items-center gap-1 ${t.textMuted}`}>
                <MapPin className="w-3 h-3" />
                <span>{cleanText(flyerData.location) || 'Río Cuarto, Córdoba · Todo el país'}</span>
              </span>
            </div>
          </div>

          {/* 2. Editorial Headline & Slogan */}
          <div className="space-y-2.5">
            <h3 className={`font-editorial ${isStory ? 'text-2xl sm:text-[28px]' : 'text-2xl sm:text-3xl'} font-bold leading-[1.15] tracking-tight ${t.textPrimary}`}>
              {cleanText(flyerData.hookTitle) ||
                'Software a Medida, Investigación de Ciberdelitos & Asesoramiento Profesional.'}
            </h3>
            <p className={`text-xs sm:text-[13px] leading-relaxed ${t.textSecondary}`}>
              {cleanText(flyerData.slogan)}
            </p>
          </div>

          {/* 3. Realistic Photographic Showcase Strip (3 Core Practice Areas) */}
          <div className="grid grid-cols-3 gap-2.5">
            {[
              {
                img: sistemaLaptopImg,
                tag: '01 · SOFTWARE & ARCA',
                title: 'Sistemas & Webs a Medida',
              },
              {
                img: posGastronomicoImg,
                tag: '02 · COMERCIOS & POS',
                title: 'Gastronomía, Stock & RRHH',
              },
              {
                img: ciberdelitosImg,
                tag: '03 · CIBERSEGURIDAD',
                title: 'Ciberdelitos & Asesoría',
              },
            ].map(card => (
              <div
                key={card.tag}
                className={`relative rounded-xl overflow-hidden border ${t.cardBorder} shadow-sm group aspect-[16/10] bg-stone-900`}
              >
                <img
                  src={card.img}
                  alt={card.title}
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <div className="absolute bottom-2 left-2 right-2 text-white">
                  <span className="block text-[8px] font-bold uppercase tracking-widest text-emerald-300/95">
                    {card.tag}
                  </span>
                  <span className="block text-[10px] sm:text-[11px] font-bold leading-tight truncate">
                    {card.title}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* 4. Three Institutional Practice Pillars */}
          <div className={`grid grid-cols-1 ${isStory ? 'gap-2' : 'sm:grid-cols-3 gap-2.5'}`}>
            <div className={`p-3 rounded-xl border ${t.cardBg} ${t.cardBorder} space-y-1`}>
              <div className="flex items-center gap-1.5">
                <Code2 className={`w-4 h-4 shrink-0 ${t.accentText}`} />
                <span className={`text-[11px] font-bold uppercase tracking-wide ${t.textPrimary}`}>
                  Desarrollo a Medida
                </span>
              </div>
              <p className={`text-[11px] leading-snug ${t.textSecondary}`}>
                POS, stock, facturación ARCA, cartas QR, fichaje de personal y sitios web comerciales.
              </p>
            </div>

            <div className={`p-3 rounded-xl border ${t.cardBg} ${t.cardBorder} space-y-1`}>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className={`w-4 h-4 shrink-0 ${t.accentText}`} />
                <span className={`text-[11px] font-bold uppercase tracking-wide ${t.textPrimary}`}>
                  Investigación Ciberdelitos
                </span>
              </div>
              <p className={`text-[11px] leading-snug ${t.textSecondary}`}>
                Análisis de estafas virtuales, suplantación, trazabilidad OSINT e informes de evidencia digital.
              </p>
            </div>

            <div className={`p-3 rounded-xl border ${t.cardBg} ${t.cardBorder} space-y-1`}>
              <div className="flex items-center gap-1.5">
                <Briefcase className={`w-4 h-4 shrink-0 ${t.accentText}`} />
                <span className={`text-[11px] font-bold uppercase tracking-wide ${t.textPrimary}`}>
                  Asesoría &amp; Consultoría
                </span>
              </div>
              <p className={`text-[11px] leading-snug ${t.textSecondary}`}>
                Consultoría tecnológica, auditoría de seguridad digital, protección de cuentas y capacitación.
              </p>
            </div>
          </div>

          {/* 5. Detailed Services Checklist */}
          <div className={`p-4 rounded-2xl border ${t.subtleStripBg} ${t.cardBorder} space-y-2.5`}>
            <div className="flex items-center justify-between">
              <span className={`text-[10px] font-bold uppercase tracking-[0.16em] ${t.accentText}`}>
                Servicios &amp; Soluciones Especializadas
              </span>
              {onNavigateToPortfolio && (
                <button
                  type="button"
                  onClick={onNavigateToPortfolio}
                  className={`text-[10px] font-bold flex items-center gap-1 hover:underline cursor-pointer ${t.accentText}`}
                >
                  <span>Ver portafolio</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              )}
            </div>

            <ul className={`grid grid-cols-1 ${isStory ? 'gap-1.5' : 'sm:grid-cols-2 gap-2'} text-[11px]`}>
              {displayedServices.map((srv, idx) => (
                <li
                  key={idx}
                  className={`flex items-start gap-2 p-2 rounded-lg border ${t.cardBg} ${t.cardBorder}`}
                >
                  <Check className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${t.accentText}`} />
                  <span className={`font-semibold leading-snug ${t.textPrimary}`}>{cleanText(srv)}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* 6. Confidentiality & Guarantee Strip */}
          {flyerData.guaranteeText && (
            <div className={`px-4 py-2.5 rounded-xl border flex items-center justify-center gap-2 text-center ${t.pillBg} ${t.pillBorder}`}>
              <ShieldCheck className={`w-4 h-4 shrink-0 ${t.accentText}`} />
              <span className={`text-[11px] font-bold tracking-wide ${t.pillText}`}>
                {cleanText(flyerData.guaranteeText)}
              </span>
            </div>
          )}

          {/* 7. Executive Contact Footer + High-Contrast Scannable QR */}
          <div className={`pt-4 border-t ${t.paperRule} flex flex-col sm:flex-row items-center justify-between gap-4`}>
            <div className="space-y-1.5 text-center sm:text-left">
              <span className={`text-[10px] font-bold uppercase tracking-[0.16em] block ${t.accentText}`}>
                {cleanText(flyerData.callToAction) || 'Contacto Directo & Confidencial'}
              </span>

              <div className={`space-y-0.5 text-xs sm:text-sm font-bold ${t.textPrimary}`}>
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <Phone className={`w-3.5 h-3.5 ${t.accentText}`} />
                  <span>Anahí Gilardi: <span className="font-mono">{ANAHI_PHONE_FORMATTED}</span></span>
                </div>
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <Phone className={`w-3.5 h-3.5 ${t.accentText}`} />
                  <span>Enzo Girardi: <span className="font-mono">{ENZO_PHONE_FORMATTED}</span></span>
                </div>
              </div>

              <div className={`text-[11px] flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-0.5 ${t.textMuted}`}>
                <span className="inline-flex items-center gap-1">
                  <Mail className="w-3 h-3" />
                  <span>{flyerData.email}</span>
                </span>
                <span className="font-mono font-semibold">riocuarto-web-chi.vercel.app</span>
              </div>
            </div>

            <div className="flex flex-col items-center shrink-0">
              <div className={`bg-white p-2.5 rounded-xl border-2 shadow-lg ${t.qrFrameBorder}`}>
                <QRCodeSVG value={qrTarget} size={96} level="H" includeMargin={false} />
              </div>
              <span className={`text-[9px] font-bold uppercase tracking-widest mt-1.5 ${t.textMuted}`}>
                Escanear con celular
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
