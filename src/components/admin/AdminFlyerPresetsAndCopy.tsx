import React, { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Download, Sparkles, Copy, Check, Megaphone, Loader2 } from 'lucide-react';
import type { FlyerData, FlyerFormat, FlyerTheme } from '../../types';
import { exportFlyerAsPng } from '../../lib/flyerPngExporter';
import { PUBLIC_SITE_URL } from '../../lib/sheetsDb';

interface AdminFlyerPresetsAndCopyProps {
  flyerData: FlyerData;
  setFlyerData: React.Dispatch<React.SetStateAction<FlyerData>>;
  theme: FlyerTheme;
  format: FlyerFormat;
  onSaveConfig: (data: FlyerData) => Promise<boolean>;
}

const RUBRO_PRESETS: {
  id: string;
  label: string;
  patch: Partial<FlyerData>;
}[] = [
  {
    id: 'estudio-integral',
    label: 'Estudio Integral (Software + Ciberdelitos + Asesoría)',
    patch: {
      promoBadge: 'ESTUDIO DE SOFTWARE, CIBERSEGURIDAD & CONSULTORÍA',
      hookTitle: 'Software a Medida, Investigación de Ciberdelitos & Asesoramiento Profesional',
      slogan: 'Desarrollamos sistemas comerciales y sitios web, investigamos estafas y ciberdelitos con preservación de evidencia digital, y asesoramos a empresas, estudios y particulares.',
      mainServices: [
        'Sistemas a Medida, Punto de Venta (POS), Stock & Facturación ARCA',
        'Investigación de Ciberdelitos, Estafas Virtuales & Evidencia OSINT',
        'Asesoramiento Tecnológico, Consultoría IT & Auditoría de Seguridad',
        'Sistemas Gastronómicos, Cafeterías, Comandas & Carta Digital QR',
        'Reloj de Fichaje de Personal & Liquidación de Horas en Sheets',
        'Páginas Web Comerciales, Tiendas Online & Turneros 24/7',
      ],
      guaranteeText: 'Confidencialidad estricta • Diagnóstico inicial y presupuesto sin cargo',
      callToAction: 'CONTACTO DIRECTO & CONFIDENCIAL POR WHATSAPP',
    },
  },
  {
    id: 'ciberdelitos-forense',
    label: 'Investigación de Ciberdelitos & Ciberseguridad',
    patch: {
      promoBadge: 'INVESTIGACIÓN DIGITAL • OSINT • CIBERSEGURIDAD',
      hookTitle: 'Investigación Técnica de Ciberdelitos, Estafas Virtuales & Evidencia Digital',
      slogan: 'Asistencia técnica confidencial para víctimas de fraudes digitales, empresas y estudios jurídicos. Trazabilidad de incidentes, protección de cuentas y prevención.',
      mainServices: [
        'Investigación Técnica de Estafas Virtuales, Phishing y Fraudes',
        'Rastreo e Inteligencia de Fuentes Abiertas (OSINT) y Trazabilidad',
        'Informes Técnicos y Preservación de Evidencia Digital p/ Estudios',
        'Recuperación, Blindaje y Protección de Cuentas, Redes y Correos',
        'Auditoría de Vulnerabilidades en Sitios Web y Sistemas Comerciales',
        'Capacitación Preventiva Antifraude para Empresas y Equipos',
      ],
      guaranteeText: 'Reserva y confidencialidad absoluta en cada consulta',
      callToAction: 'CONSULTA TÉCNICA CONFIDENCIAL POR WHATSAPP',
    },
  },
  {
    id: 'asesoramiento-it',
    label: 'Asesoramientos Tecnológicos & Consultoría',
    patch: {
      promoBadge: 'CONSULTORÍA IT & TRANSFORMACIÓN DIGITAL PARA EMPRESAS',
      hookTitle: 'Asesoramiento Tecnológico Profesional para Ordenar y Proteger tu Negocio',
      slogan: 'Diagnosticamos tus procesos, elegimos e implementamos la tecnología exacta que tu empresa necesita, aseguramos tus datos y capacitamos a tu equipo.',
      mainServices: [
        'Diagnóstico Integral de Procesos Comerciales y Administrativos',
        'Asesoramiento en Elección e Implementación de Software y Equipos',
        'Auditoría de Seguridad Digital, Backups y Control de Accesos',
        'Automatización de Planillas, Reportes y Flujos en Google Sheets',
        'Vinculación Fiscal con Facturación Electrónica ARCA (ex AFIP)',
        'Capacitación Práctica al Personal y Soporte Técnico Directo',
      ],
      guaranteeText: 'Acompañamiento directo de los especialistas sin intermediarios',
      callToAction: 'AGENDÁ UNA REUNIÓN DE ASESORAMIENTO POR WHATSAPP',
    },
  },
  {
    id: 'gastronomia-qr',
    label: 'Gastronomía & Carta QR',
    patch: {
      promoBadge: 'RESTAURANTES • BARES • CAFETERÍAS • PIZZERÍAS',
      hookTitle: 'Gestión Gastronómica, Comandas a Cocina & Carta Digital QR sin Comisiones',
      slogan: 'Agilizá la atención de tu salón, actualizá precios en segundos desde el celular y controlá caja y turnos de personal desde un solo lugar.',
      mainServices: [
        'Mapa de Mesas Interactivo y Toma de Comandas en Celular/Tablet',
        'Despacho Instantáneo de Pedidos a Cocina y Barra',
        'Carta Digital QR Autoadministrable con 0% de Comisión',
        'Módulo Delivery, Retiro en Mostrador y Pizzerías Mitad/Mitad',
        'Arqueo de Caja por Turno y Facturación Electrónica ARCA',
        'Reloj de Fichaje de Mozos y Personal Sincronizado a Sheets',
      ],
      guaranteeText: 'Instalación en el local, carga de carta inicial y capacitación incluida',
      callToAction: 'SOLICITÁ UNA DEMOSTRACIÓN REAL PARA TU LOCAL',
    },
  },
  {
    id: 'comercios-arca',
    label: 'Comercios, Stock & ARCA',
    patch: {
      promoBadge: 'FERRETERÍAS • REPUESTOS • INDUMENTARIA • COMERCIOS',
      hookTitle: 'Punto de Venta Ágil, Control de Stock Exacto & Facturación ARCA',
      slogan: 'Cobrá en segundos con lector de código de barras, administrá cuentas corrientes y mantené tu inventario y precios al día.',
      mainServices: [
        'Punto de Venta Rápido con Lector de Código de Barras y Balanzas',
        'Facturación Electrónica ARCA (ex AFIP) A, B y C en 1 Clic',
        'Control de Stock en Tiempo Real, Talles, Colores y Depósitos',
        'Cuentas Corrientes de Clientes y Emisión de Presupuestos PDF',
        'Catálogo Web Conectado Directo a tu WhatsApp Comercial',
        'Actualización Masiva de Listas de Precios por Proveedor',
      ],
      guaranteeText: 'Funciona sin comisiones por venta y con soporte directo',
      callToAction: 'PEDÍ TU DEMO Y PRESUPUESTO A MEDIDA POR WHATSAPP',
    },
  },
  {
    id: 'fichaje-personal',
    label: 'Fichaje & Horas Personal',
    patch: {
      promoBadge: 'CONTROL DE ASISTENCIA & LIQUIDACIÓN DE HORAS',
      hookTitle: 'Reloj de Fichaje Digital & Conteo Automático de Horas en Google Sheets',
      slogan: 'Tus empleados registran ingreso, descansos y salida con su PIN individual, y el sistema calcula las horas exactas del día y la quincena sin errores.',
      mainServices: [
        'Fichaje Rápido con PIN Personal desde Tablet, PC o Celular',
        'Registro Exacto de Entrada, Pausas de Descanso y Egreso',
        'Vista Privada "Mis Horas" para Consulta de Cada Trabajador',
        'Sincronización Automática en Vivo con tu Planilla Google Sheets',
        'Reportes Diarios, Semanales y Quincenales en PDF y Excel',
        'Control de Puntualidad y Turnos Cortados o Rotativos',
      ],
      guaranteeText: 'Listo para usar en minutos sin comprar relojes biométricos costosos',
      callToAction: 'SOLICITÁ UNA DEMO DEL SISTEMA DE FICHAJE',
    },
  },
];

export const AdminFlyerPresetsAndCopy: React.FC<AdminFlyerPresetsAndCopyProps> = ({
  flyerData,
  setFlyerData,
  theme,
  format,
  onSaveConfig,
}) => {
  const hiddenQrRef = useRef<HTMLDivElement>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const applyPreset = async (patch: Partial<FlyerData>) => {
    const next = { ...flyerData, ...patch };
    setFlyerData(next);
    await onSaveConfig(next);
  };

  const handleDownloadPng = async () => {
    setIsExporting(true);
    try {
      const qrCanvas = hiddenQrRef.current?.querySelector('canvas') || null;
      await exportFlyerAsPng(flyerData, theme, format, qrCanvas);
    } finally {
      setIsExporting(false);
    }
  };

  const adCopies = [
    {
      id: 'ig-integral',
      title: 'Anuncio Integral (Software + Ciberdelitos + Asesoramiento)',
      text: `Tecnología profesional, seguridad y desarrollo a medida en Río Cuarto y todo el país.\n\nEn Río Cuarto Web (Anahí Gilardi & Enzo Girardi) trabajamos en 3 áreas especializadas:\n1️⃣ Desarrollo de Software y Webs a Medida: punto de venta, stock, facturación ARCA, cartas QR, fichaje de personal y sitios comerciales sin comisiones.\n2️⃣ Investigación de Ciberdelitos y Ciberseguridad: asistencia técnica confidencial ante estafas virtuales, suplantación de identidad, trazabilidad OSINT, preservación de evidencia digital y auditorías preventivas.\n3️⃣ Asesoramiento Tecnológico: diagnóstico y modernización digital para comercios, empresas, estudios jurídicos y particulares.\n\n📲 Consulta directa y confidencial:\n👉 ${PUBLIC_SITE_URL}?utm_source=instagram&utm_medium=ads&utm_campaign=estudio_integral`,
    },
    {
      id: 'ciberdelitos-copy',
      title: 'Publicación Especial: Investigación de Ciberdelitos & Asesoría',
      text: `¿Sufriste una estafa virtual, acceso no autorizado a tus cuentas o querés blindar la seguridad digital de tu empresa? 🛡️\n\nBrindamos servicio técnico confidencial de Investigación de Ciberdelitos y Asesoramiento en Ciberseguridad:\n• Análisis técnico de fraudes digitales, phishing y suplantación de identidad\n• Rastreo OSINT y preservación de evidencia digital para denuncias y estudios jurídicos\n• Blindaje de cuentas críticas (WhatsApp, correos corporativos, redes y sistemas)\n• Auditoría preventiva de sitios web y servidores\n\nAtención directa y reservada con nuestros especialistas.\n👉 ${PUBLIC_SITE_URL}?utm_source=instagram&utm_medium=post&utm_campaign=ciberdelitos_asesoria\n\n#Ciberseguridad #Ciberdelitos #InformaticaForense #OSINT #PrevencionDeEstafas #RioCuarto #Cordoba #AsesoramientoTecnologico`,
    },
    {
      id: 'wa-difusion',
      title: 'Mensaje Formal para WhatsApp (Empresas, Comercios y Estudios)',
      text: `Hola, ¿cómo estás? Te escribimos de *Río Cuarto Web* (Anahí Gilardi y Enzo Girardi).\n\nQueríamos comentarte que además de desarrollar *sistemas de gestión a medida, facturación ARCA, control de horas de personal y páginas web comerciales*, incorporamos nuestra área formal de *Investigación Digital de Ciberdelitos y Asesoramiento Tecnológico / Ciberseguridad* para empresas, estudios y particulares.\n\nPodés ver todos nuestros servicios y solicitar asesoramiento o una demo sin cargo en nuestra web:\n👉 ${PUBLIC_SITE_URL}?utm_source=whatsapp&utm_medium=difusion&utm_campaign=servicios_completos`,
    },
    {
      id: 'wa-estado',
      title: 'Texto Breve para Estado de WhatsApp / Historia Instagram',
      text: `Software a Medida • Investigación de Ciberdelitos • Asesoramiento Tecnológico y Ciberseguridad.\nAtención directa y confidencial — Anahí Gilardi & Enzo Girardi.\n👉 ${PUBLIC_SITE_URL}?utm_source=whatsapp&utm_medium=estados&utm_campaign=estado_estudio`,
    },
  ];

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(id);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      /* ignore */
    }
  };

  const formatDimensionsLabel =
    format === 'poster-story'
      ? 'Story / Reel HD (1080×1920)'
      : format === 'square-post'
        ? 'Post Cuadrado HD (1080×1080)'
        : format === 'business-card'
          ? 'Tarjeta Ejecutiva HD (1200×680)'
          : 'Flyer Horizontal HD (1600×1040)';

  return (
    <div className="space-y-6">
      <div ref={hiddenQrRef} className="hidden" aria-hidden="true">
        <QRCodeCanvas
          value={flyerData.qrUrl || `${PUBLIC_SITE_URL}?utm_source=qr_folleto&utm_medium=flyer_png&utm_campaign=flyer_oficial`}
          size={360}
          level="H"
          bgColor="#FFFFFF"
          fgColor="#1E1B1B"
          marginSize={1}
        />
      </div>

      <div className="bg-white border border-stone-300 rounded-3xl p-6 shadow-md space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200 pb-4">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#1e1b1b] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#4a5d4a]" />
              <span>Plantillas Realistas del Flyer + Descarga PNG con Fotografías Reales</span>
            </h2>
            <p className="text-xs text-stone-600 mt-0.5">
              Seleccioná una línea de servicio para actualizar el diseño del flyer y descargalo en calidad de imprenta/redes.
            </p>
          </div>

          <button
            type="button"
            disabled={isExporting}
            onClick={() => void handleDownloadPng()}
            className="px-5 py-3 rounded-sm bg-[#4a5d4a] hover:bg-[#3b4b3b] disabled:opacity-60 text-white font-bold text-xs uppercase tracking-wider shadow-lg flex items-center gap-2 shrink-0 cursor-pointer"
          >
            {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
            <span>Descargar {formatDimensionsLabel}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {RUBRO_PRESETS.map(preset => (
            <button
              key={preset.id}
              type="button"
              onClick={() => void applyPreset(preset.patch)}
              className="px-3.5 py-2 rounded-full bg-[#fcf9f8] hover:bg-[#4a5d4a] hover:text-white text-[#1e1b1b] border border-stone-300 text-xs font-bold transition cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white border border-stone-300 rounded-3xl p-6 shadow-md space-y-4">
        <div className="border-b border-stone-200 pb-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#1e1b1b] flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-[#4a5d4a]" />
            <span>Textos Publicitarios Listos para Copiar (Software, Ciberdelitos &amp; Asesoramiento)</span>
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {adCopies.map(item => (
            <div key={item.id} className="bg-[#fcf9f8] border border-stone-200 rounded-2xl p-4 flex flex-col justify-between space-y-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <strong className="text-xs font-bold uppercase tracking-wide text-[#4a5d4a]">
                    {item.title}
                  </strong>
                  <button
                    type="button"
                    onClick={() => void copyText(item.id, item.text)}
                    className="px-3 py-1 rounded-sm bg-white border border-stone-300 hover:bg-stone-50 text-xs font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    {copiedKey === item.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="text-[11px] text-stone-700 whitespace-pre-wrap font-sans leading-relaxed bg-white p-3 rounded-xl border border-stone-200 max-h-48 overflow-y-auto">
                  {item.text}
                </pre>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
