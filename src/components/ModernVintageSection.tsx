import React from 'react';
import {
  MessageCircle,
  Check,
  Sparkles,
  ShieldCheck,
  Receipt,
  Headphones,
  GraduationCap,
  Zap,
  Smartphone,
  BarChart3,
  Wrench,
  ArrowRight,
  MessagesSquare,
  FileText,
  Settings2,
  Rocket,
  Clock,
  Globe,
  QrCode,
  Stethoscope,
  Lock,
  Briefcase
} from 'lucide-react';
import { getWhatsAppUrl } from '../lib/whatsapp';
import { trackAdEvent } from '../lib/sheetsDb';
import { GastronomicVideoPlayer } from './GastronomicVideoPlayer';
import { PromoVideoSection } from './PromoVideoSection';
import { PlansAndModalitiesSection } from './PlansAndModalitiesSection';
import { TestimonialsSection } from './TestimonialsSection';
import { FaqAccordionSection } from './FaqAccordionSection';
import { QuickLeadFormSection } from './QuickLeadFormSection';
import sistemaGastronomicoLaptopImg from '../assets/sistema_gastronomico_laptop.webp';
import posGastronomicoImg from '../assets/pos_gastronomico.webp';
import ferreteriaImg from '../assets/ferreteria.webp';
import ciberdelitosAsesoriaImg from '../assets/ciberdelitos_asesoria.webp';

interface ModernVintageSectionProps {
  phone: string;
  onNavigateToPortfolio?: () => void;
  onNavigateToCalculator?: () => void;
}

const TRUST_ITEMS = [
  { icon: ShieldCheck, label: 'Cero comisiones por venta' },
  { icon: Receipt, label: 'Facturación ARCA (ex AFIP)' },
  { icon: Headphones, label: 'Soporte directo por WhatsApp' },
  { icon: GraduationCap, label: 'Instalación y capacitación' }
];

const BENEFITS = [
  {
    icon: Zap,
    title: 'Vendé más rápido',
    text: 'Caja ágil con código de barras, cobro con efectivo, tarjeta o Mercado Pago y tickets al instante. Menos filas, más ventas.'
  },
  {
    icon: BarChart3,
    title: 'Controlá tu stock y tus números',
    text: 'Stock en tiempo real, alertas de faltantes, cierre de caja diario y reportes claros de ventas y rentabilidad.'
  },
  {
    icon: Smartphone,
    title: 'Tu negocio en el celular',
    text: 'Consultá ventas y caja desde cualquier lugar. Catálogo web con pedidos directos a tu WhatsApp.'
  },
  {
    icon: Wrench,
    title: 'Hecho a tu medida',
    text: 'No es un sistema genérico: lo adaptamos a tu rubro y a tu forma de trabajar, y lo hacemos crecer con vos.'
  }
];

const STEPS = [
  { icon: MessagesSquare, title: 'Charlamos', text: 'Nos contás por WhatsApp cómo trabaja tu negocio y qué necesitás resolver.' },
  { icon: FileText, title: 'Propuesta', text: 'Te enviamos una propuesta clara con alcance, tiempos y presupuesto sin compromiso.' },
  { icon: Settings2, title: 'Configuración', text: 'Desarrollamos y configuramos el sistema, y cargamos tus productos, precios y clientes.' },
  { icon: Rocket, title: 'Capacitación', text: 'Te enseñamos a usarlo en minutos y quedamos a tu lado con soporte directo.' }
];

export const ModernVintageSection: React.FC<ModernVintageSectionProps> = ({
  phone,
  onNavigateToPortfolio
}) => {
  const whatsappAnahiUrl = getWhatsAppUrl(
    'Hola Anahí! Vi la página de Río Cuarto Web y quisiera pedir un presupuesto para mi negocio.',
    'anahi'
  );
  const whatsappEnzoUrl = getWhatsAppUrl(
    'Hola Enzo! Vi la página de Río Cuarto Web y quisiera pedir un presupuesto para mi negocio.',
    'enzo'
  );

  return (
    <div className="space-y-20 sm:space-y-28 bg-[#fcf9f8] text-[#1e1b1b] rounded-3xl sm:rounded-[40px] p-6 sm:p-12 lg:p-16 border border-stone-300/80 shadow-2xl font-montserrat">

      {/* ========================================================
          1. HERO
      ======================================================== */}
      <section className="space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#4a5d4a]/10 text-[#4a5d4a] border border-[#4a5d4a]/20 text-[11px] font-bold uppercase tracking-[0.16em]">
              <Sparkles className="w-3.5 h-3.5" />
              Software a Medida · Ciberseguridad · Asesoría
            </span>

            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight text-[#1e1b1b]">
              Tecnología, seguridad digital y sistemas{' '}
              <span className="text-[#4a5d4a] italic font-normal">hechos a medida.</span>
            </h1>

            <p className="text-base sm:text-lg text-[#1e1b1b]/75 leading-relaxed max-w-lg">
              Desarrollamos software comercial, facturación ARCA, cartas QR y sitios web; realizamos investigación técnica de ciberdelitos y brindamos asesoramiento tecnológico confidencial para empresas, estudios y particulares.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#solicitar-demo"
                onClick={() => trackAdEvent('clic_hero_formulario', 'Botón Pedir Presupuesto Hero')}
                className="bg-[#4a5d4a] hover:bg-[#3b4b3b] text-white px-7 py-4 min-h-[48px] rounded-sm font-semibold text-xs sm:text-sm uppercase tracking-wider transition shadow-lg inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                Pedir demo / presupuesto
              </a>
              {onNavigateToPortfolio ? (
                <button
                  type="button"
                  onClick={onNavigateToPortfolio}
                  className="border border-[#4a5d4a] text-[#4a5d4a] hover:bg-[#4a5d4a]/10 px-7 py-4 min-h-[48px] rounded-sm font-semibold text-xs sm:text-sm uppercase tracking-wider transition inline-flex items-center gap-2 cursor-pointer"
                >
                  Ver proyectos
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <a
                  href="#solutions"
                  className="border border-[#4a5d4a] text-[#4a5d4a] hover:bg-[#4a5d4a]/10 px-7 py-4 min-h-[48px] rounded-sm font-semibold text-xs sm:text-sm uppercase tracking-wider transition inline-flex items-center gap-2"
                >
                  Ver soluciones
                  <ArrowRight className="w-4 h-4" />
                </a>
              )}
            </div>

            <p className="text-xs text-[#1e1b1b]/60">
              Desarrollado por <strong className="text-[#1e1b1b]/80">Anahí Gilardi &amp; Enzo Girardi</strong> · Respuesta en el día
            </p>
          </div>

          <div className="lg:col-span-6">
            <PromoVideoSection variant="hero" />
          </div>
        </div>

        {/* Trust strip */}
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {TRUST_ITEMS.map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="flex items-center gap-3 bg-white border border-stone-200 rounded-xl px-4 py-3.5 shadow-sm"
            >
              <span className="flex items-center justify-center w-9 h-9 shrink-0 rounded-full bg-[#4a5d4a]/10">
                <Icon className="w-4.5 h-4.5 text-[#4a5d4a]" />
              </span>
              <span className="text-xs sm:text-sm font-semibold text-[#1e1b1b]/85 leading-snug">{label}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* ========================================================
          2. BENEFICIOS
      ======================================================== */}
      <section aria-labelledby="benefits-title" className="space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#4a5d4a]">Por qué elegirnos</span>
          <h2 id="benefits-title" className="font-editorial text-3xl sm:text-5xl font-bold tracking-tight text-[#1e1b1b]">
            Menos planillas. Más control.
          </h2>
          <p className="text-sm sm:text-base text-[#1e1b1b]/70 font-light leading-relaxed">
            Herramientas simples para el día a día de tu comercio, pensadas para que dejes de perder tiempo y plata.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {BENEFITS.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-[#4a5d4a]/40 transition duration-300 space-y-3"
            >
              <span className="flex items-center justify-center w-12 h-12 rounded-xl bg-[#4a5d4a] text-white shadow-md">
                <Icon className="w-5 h-5" />
              </span>
              <h3 className="font-editorial text-xl font-bold text-[#1e1b1b]">{title}</h3>
              <p className="text-xs sm:text-sm text-[#1e1b1b]/70 leading-relaxed">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================
          3. SOLUCIONES DE SOFTWARE A MEDIDA (3 MÓDULOS EN ESPAÑOL)
      ======================================================== */}
      <section id="solutions" className="space-y-16 sm:space-y-24 scroll-mt-24">
        
        {/* Título de la Sección */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#4a5d4a]">Casos reales</span>
          <h2 className="font-editorial text-3xl sm:text-5xl font-bold tracking-tight text-[#1e1b1b]">
            Sistemas funcionando en negocios reales.
          </h2>
          <p className="text-sm sm:text-base text-[#1e1b1b]/70 leading-relaxed font-light">
            Facturación, gastronomía y comercio minorista: cada sistema se adapta al rubro, desde el control de stock hasta el punto de venta y la facturación automática.
          </p>
        </div>

        {/* MÓDULO 01: Integración & Facturación ARCA */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-[#4a5d4a]/15 text-[#4a5d4a] text-[11px] font-bold uppercase tracking-wider">
              MÓDULO 01
            </span>
            <h3 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1e1b1b]">
              Integración & Facturación ARCA
            </h3>
            <p className="text-xs sm:text-sm text-[#1e1b1b]/70 leading-relaxed">
              Automatizá tu facturación con sincronización directa con ARCA (ex AFIP). Cumplimiento normativo total, emisión instantánea y reportes contables sin intermediarios.
            </p>
            <ul className="space-y-2 pt-2 text-xs font-semibold text-[#1e1b1b]/90">
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-[#4a5d4a]" />
                <span>Facturación Electrónica Automática A, B y C</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-[#4a5d4a]" />
                <span>Cálculo Impositivo en Tiempo Real con CAE Oficial</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden shadow-xl border border-stone-200 bg-stone-100 flex items-center justify-center">
              <img 
                src={sistemaGastronomicoLaptopImg} 
                alt="Sistema de Gestión y Facturación en Notebook" 
                loading="lazy"
                decoding="async"
                className="w-full h-80 sm:h-96 lg:h-[460px] object-cover object-[center_55%]"
              />
            </div>
          </div>
        </div>

        {/* MÓDULO 02: POS y Gestión Gastronómica */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <GastronomicVideoPlayer posterSrc={posGastronomicoImg} />
          </div>

          <div className="lg:col-span-6 space-y-4 order-1 lg:order-2">
            <span className="inline-block px-3 py-1 rounded-full bg-[#4a5d4a]/15 text-[#4a5d4a] text-[11px] font-bold uppercase tracking-wider">
              MÓDULO 02
            </span>
            <h3 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1e1b1b]">
              POS y Gestión Gastronómica
            </h3>
            <p className="text-xs sm:text-sm text-[#1e1b1b]/70 leading-relaxed">
              Interfaz táctil fluida y ultrarrápida para bares, restos y confiterías. Administrá el mapa de mesas, dividí cuentas por cliente y enviá comandas a la cocina al instante.
            </p>
            <ul className="space-y-2 pt-2 text-xs font-semibold text-[#1e1b1b]/90">
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-[#4a5d4a]" />
                <span>Gestión Visual de Mesas y Salón Interactivo</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-[#4a5d4a]" />
                <span>Comandas en Cocina y Despacho Rápido (KDS)</span>
              </li>
            </ul>
          </div>
        </div>

        {/* MÓDULO 03: Tiendas Online, Catálogo Web y Control de Stock */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-[#4a5d4a]/15 text-[#4a5d4a] text-[11px] font-bold uppercase tracking-wider">
              MÓDULO 03
            </span>
            <h3 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1e1b1b]">
              Tiendas Online, Catálogo & Stock
            </h3>
            <p className="text-xs sm:text-sm text-[#1e1b1b]/70 leading-relaxed">
              Catálogo web moderno y autoadministrable para ferreterías, corralones y comercios. Carrito de pedidos directos por WhatsApp, control de inventario, matriz de categorías y precios en tiempo real.
            </p>
            <ul className="space-y-2 pt-2 text-xs font-semibold text-[#1e1b1b]/90">
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-[#4a5d4a]" />
                <span>Catálogo Web con Carrito y Pedidos directos a WhatsApp</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-[#4a5d4a]" />
                <span>Control de Stock, Categorías (Seguridad, Electricidad) y Ofertas</span>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-6">
            <div className="relative group">
              {/* Resplandor ambiental de fondo */}
              <div className="absolute -inset-1.5 bg-gradient-to-r from-amber-600/20 via-[#4a5d4a]/20 to-stone-400/20 rounded-3xl blur-xl opacity-60 group-hover:opacity-100 transition duration-700 -z-10" />

              {/* Chasis de Ventana Browser E-Commerce */}
              <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-b from-[#2a2626] via-[#1d1a1a] to-[#121111] p-1.5 sm:p-2.5 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.1)] border border-stone-800">
                
                {/* Barra Superior Estilo Navegador Premium */}
                <div className="bg-[#242020] px-4 py-2.5 sm:py-3 rounded-t-[1.3rem] border-b border-stone-800 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#ef4444]/80 shadow-sm" />
                    <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#f59e0b]/80 shadow-sm" />
                    <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#10b981]/80 shadow-sm" />
                  </div>

                  {/* Barra de dirección URL */}
                  <div className="hidden sm:flex items-center space-x-2 bg-stone-900/90 border border-stone-700/80 px-3 py-1 rounded-full text-[10px] text-stone-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="font-mono text-stone-300">ferreteria.com.ar/catalogo</span>
                  </div>

                  <span className="text-[10px] sm:text-xs font-semibold tracking-wider uppercase text-stone-200">
                    Ferretería
                  </span>
                </div>

                {/* Imagen del Sistema / Catálogo */}
                <div className="relative aspect-[16/9] sm:aspect-[2.05/1] w-full bg-stone-950 overflow-hidden rounded-b-[1.3rem]">
                  <img 
                    src={ferreteriaImg} 
                    alt="Ferretería - Catálogo Web, Carrito y Control de Stock" 
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none" />

                  {/* Badge flotante inferior */}
                  <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 glass-card-vintage px-3 py-1.5 rounded-full border border-white/20 text-white text-[10px] sm:text-xs font-medium flex items-center space-x-2 shadow-xl backdrop-blur-md bg-black/50">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span className="tracking-wide">Catálogo Online, Carrito y Pedidos WhatsApp</span>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>

        {/* MÓDULO 04: Investigación de Ciberdelitos, Ciberseguridad & Asesoramientos */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <div className="relative group">
              <div className="absolute -inset-1.5 bg-gradient-to-r from-[#4a5d4a]/25 via-slate-500/15 to-[#4a5d4a]/25 rounded-3xl blur-xl opacity-70 group-hover:opacity-100 transition duration-700 -z-10" />
              <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-b from-[#23272a] via-[#181b1d] to-[#101214] p-1.5 sm:p-2.5 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.55)] border border-stone-800">
                <div className="bg-[#1e2224] px-4 py-2.5 sm:py-3 rounded-t-[1.3rem] border-b border-stone-800 flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#ef4444]/80" />
                    <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#f59e0b]/80" />
                    <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#10b981]/80" />
                  </div>
                  <div className="hidden sm:flex items-center space-x-2 bg-stone-900/90 border border-stone-700/80 px-3 py-1 rounded-full text-[10px] text-stone-300">
                    <Lock className="w-3 h-3 text-emerald-400" />
                    <span className="font-mono text-stone-300">OSINT · Evidencia Digital · Auditoría</span>
                  </div>
                  <span className="text-[10px] sm:text-xs font-semibold tracking-wider uppercase text-stone-200">
                    Confidencial
                  </span>
                </div>

                <div className="relative aspect-[16/9] sm:aspect-[2.05/1] w-full bg-stone-950 overflow-hidden rounded-b-[1.3rem]">
                  <img
                    src={ciberdelitosAsesoriaImg}
                    alt="Investigación de Ciberdelitos, Auditoría de Ciberseguridad y Asesoramiento Tecnológico"
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 px-3 py-1.5 rounded-full border border-white/20 text-white text-[10px] sm:text-xs font-medium flex items-center space-x-2 shadow-xl backdrop-blur-md bg-black/60">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                    <span className="tracking-wide">Investigación Digital, Prevención &amp; Consultoría</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4 order-1 lg:order-2">
            <span className="inline-block px-3 py-1 rounded-full bg-[#4a5d4a]/15 text-[#4a5d4a] text-[11px] font-bold uppercase tracking-wider">
              MÓDULO 04 · NUEVA ÁREA
            </span>
            <h3 className="font-editorial text-3xl sm:text-4xl font-bold text-[#1e1b1b]">
              Investigación de Ciberdelitos &amp; Asesoramientos
            </h3>
            <p className="text-xs sm:text-sm text-[#1e1b1b]/75 leading-relaxed">
              Asistencia técnica reservada ante estafas virtuales, suplantación de identidad, accesos no autorizados y fraudes comerciales, junto con asesoramiento tecnológico y auditorías preventivas para empresas, estudios jurídicos y particulares.
            </p>
            <ul className="space-y-2 pt-2 text-xs font-semibold text-[#1e1b1b]/90">
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-[#4a5d4a] shrink-0" />
                <span>Trazabilidad OSINT, Análisis de Fraudes e Informes de Evidencia Digital</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-[#4a5d4a] shrink-0" />
                <span>Blindaje de Cuentas Críticas (WhatsApp, Correos, Redes) y Auditoría Web</span>
              </li>
              <li className="flex items-center space-x-2">
                <Check className="w-4 h-4 text-[#4a5d4a] shrink-0" />
                <span>Asesoramiento Tecnológico Personalizado para Empresas y Profesionales</span>
              </li>
            </ul>
            <div className="pt-2">
              <a
                href={getWhatsAppUrl('Hola Enzo y Anahí! Quisiera realizar una consulta confidencial sobre investigación de ciberdelitos / asesoramiento tecnológico.', 'enzo')}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackAdEvent('clic_whatsapp_enzo', 'Módulo Ciberdelitos & Asesoría')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-sm bg-[#4a5d4a] hover:bg-[#3b4b3b] text-white text-xs font-bold uppercase tracking-wider shadow-md transition"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Solicitar consulta confidencial</span>
              </a>
            </div>
          </div>
        </div>

        {/* Nuevas Líneas & Rubros Especializados */}
        <div className="pt-6 space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#4a5d4a]">
              Áreas de práctica &amp; rubros
            </span>
            <h3 className="font-editorial text-2xl sm:text-4xl font-bold text-[#1e1b1b]">
              Soluciones reales para cada necesidad.
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                icon: ShieldCheck,
                badge: 'CONFIDENCIAL',
                title: 'Investigación de Ciberdelitos & OSINT',
                desc: 'Análisis técnico de estafas virtuales, phishing y suplantación de identidad, con preservación documental de evidencia digital para particulares y estudios jurídicos.'
              },
              {
                icon: Briefcase,
                badge: 'CONSULTORÍA IT',
                title: 'Asesoramientos Tecnológicos & Ciberseguridad',
                desc: 'Diagnóstico digital para empresas y comercios, auditoría de vulnerabilidades web, política de backups, blindaje de cuentas y capacitación a equipos.'
              },
              {
                icon: Clock,
                badge: 'RRHH & EQUIPOS',
                title: 'Fichaje & Control de Horas de Personal',
                desc: 'Reloj de ingreso, pausas y salida con PIN individual, vista "Mis Horas" para empleados y liquidación automática en vivo en Google Sheets.'
              },
              {
                icon: QrCode,
                badge: 'GASTRONOMÍA & CAFÉS',
                title: 'Cafeterías, Bares & Carta Digital QR',
                desc: 'Menú QR interactivo autoadministrable en 10 segundos desde el celular, pedidos de salón, retiro y delivery sin pagar comisiones.'
              },
              {
                icon: Globe,
                badge: 'EMPRESAS & OFICIOS',
                title: 'Páginas Web Comerciales & Posicionamiento',
                desc: 'Sitios profesionales para refrigeración, gráficas, estudios de arquitectura, peluquerías y empresas que buscan captar clientes en Google e Instagram.'
              },
              {
                icon: Stethoscope,
                badge: 'SALUD & COMERCIOS',
                title: 'Turneros 24/7, Indumentaria & Repuestos',
                desc: 'Historias clínicas con agenda online, tiendas con matriz de talles/colores y sistemas con cuentas corrientes y presupuestos PDF.'
              }
            ].map(item => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white rounded-2xl p-6 border border-stone-200 shadow-sm hover:border-[#4a5d4a]/50 hover:shadow-lg transition flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="w-10 h-10 rounded-xl bg-[#4a5d4a]/10 text-[#4a5d4a] flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#4a5d4a]/10 text-[#4a5d4a] text-[10px] font-bold uppercase tracking-wider">
                        {item.badge}
                      </span>
                    </div>
                    <h4 className="font-editorial text-xl font-bold text-[#1e1b1b]">{item.title}</h4>
                    <p className="text-xs sm:text-sm text-[#1e1b1b]/70 leading-relaxed">{item.desc}</p>
                  </div>
                  <a
                    href="#solicitar-demo"
                    onClick={() => trackAdEvent('clic_rubro_home', item.title)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#4a5d4a] hover:underline pt-1"
                  >
                    <span>Consultar por este sistema</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              );
            })}
          </div>
        </div>

      </section>

      {/* ========================================================
          4. CÓMO TRABAJAMOS
      ======================================================== */}
      <section aria-labelledby="process-title" className="space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#4a5d4a]">Cómo trabajamos</span>
          <h2 id="process-title" className="font-editorial text-3xl sm:text-5xl font-bold tracking-tight text-[#1e1b1b]">
            De la primera charla a vender con tu sistema.
          </h2>
        </div>

        <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STEPS.map(({ icon: Icon, title, text }, idx) => (
            <li key={title} className="relative bg-white rounded-2xl p-6 border border-stone-200 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center justify-center w-11 h-11 rounded-full bg-[#4a5d4a]/10 text-[#4a5d4a]">
                  <Icon className="w-5 h-5" />
                </span>
                <span className="font-editorial text-4xl font-bold text-[#4a5d4a]/20">0{idx + 1}</span>
              </div>
              <h3 className="font-editorial text-xl font-bold text-[#1e1b1b]">{title}</h3>
              <p className="text-xs sm:text-sm text-[#1e1b1b]/70 leading-relaxed">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ========================================================
          5. PLANES (sin precios: siempre "Consultar")
      ======================================================== */}
      <section id="planes-home">
        <PlansAndModalitiesSection phone={phone} />
      </section>

      {/* ========================================================
          5.b FORMULARIO RÁPIDO DE DEMO / PRESUPUESTO (CONECTADO A SHEETS)
      ======================================================== */}
      <QuickLeadFormSection />

      {/* ========================================================
          6. TESTIMONIOS
      ======================================================== */}
      <section id="testimonios">
        <TestimonialsSection phone={phone} />
      </section>

      {/* ========================================================
          7. PREGUNTAS FRECUENTES
      ======================================================== */}
      <section id="faq">
        <FaqAccordionSection phone={phone} />
      </section>

      {/* ========================================================
          8. CTA FINAL
      ======================================================== */}
      <section className="relative overflow-hidden rounded-3xl bg-[#4a5d4a] text-white px-6 py-12 sm:px-12 sm:py-16 shadow-2xl">
        <div aria-hidden="true" className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-white/10 blur-2xl" />
        <div aria-hidden="true" className="absolute -bottom-28 -left-20 w-72 h-72 rounded-full bg-black/10 blur-2xl" />

        <div className="relative max-w-3xl mx-auto text-center space-y-6">
          <h2 className="font-editorial text-3xl sm:text-5xl font-bold tracking-tight leading-tight">
            ¿Listo para ordenar tu negocio?
          </h2>
          <p className="text-sm sm:text-lg text-white/85 font-light leading-relaxed">
            Escribinos por WhatsApp, contanos qué necesitás y te enviamos un presupuesto a medida, sin compromiso.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <a
              href={whatsappAnahiUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackAdEvent('clic_whatsapp_anahi', 'CTA Final Portada')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white text-[#2f3d2f] hover:bg-[#f3efe9] px-7 py-4 min-h-[48px] rounded-sm font-bold text-xs sm:text-sm uppercase tracking-wider transition shadow-lg"
            >
              <MessageCircle className="w-4 h-4" />
              Hablar con Anahí
            </a>
            <a
              href={whatsappEnzoUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackAdEvent('clic_whatsapp_enzo', 'CTA Final Portada')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-white/70 text-white hover:bg-white/10 px-7 py-4 min-h-[48px] rounded-sm font-bold text-xs sm:text-sm uppercase tracking-wider transition"
            >
              <MessageCircle className="w-4 h-4" />
              Hablar con Enzo
            </a>
          </div>

          <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-2 text-xs text-white/80">
            <li className="inline-flex items-center gap-1.5"><Check className="w-3.5 h-3.5" /> Presupuesto sin cargo</li>
            <li className="inline-flex items-center gap-1.5"><Check className="w-3.5 h-3.5" /> Respuesta en el día</li>
            <li className="inline-flex items-center gap-1.5"><Check className="w-3.5 h-3.5" /> Pago único o en cuotas</li>
          </ul>
        </div>
      </section>

    </div>
  );
};
