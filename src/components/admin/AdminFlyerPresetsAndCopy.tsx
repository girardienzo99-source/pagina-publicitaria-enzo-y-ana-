import React, { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Download, Sparkles, Copy, Check, Megaphone } from 'lucide-react';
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
    id: 'agencia-general',
    label: 'Multirrubro Agencia',
    patch: {
      promoBadge: 'DISEÑO DIGITAL & SOFTWARE A MEDIDA',
      hookTitle: 'EL SISTEMA QUE TU NEGOCIO NECESITA, SIN COMISIONES',
      slogan: 'Punto de venta, stock, facturación ARCA, cartas QR, fichaje de personal y páginas web comerciales.',
      mainServices: [
        'Páginas Web Comerciales & Tiendas Online',
        'Sistemas Gastronómicos, Cafeterías & Carta QR',
        'Control de Fichaje y Horas de Personal en Sheets',
        'Facturación Electrónica ARCA (ex AFIP) A, B y C',
        'Control de Stock, Talles y Código de Barras',
        'Turnero Online 24/7 & Historias Clínicas',
      ],
      callToAction: 'PEDÍ TU DEMO Y PRESUPUESTO SIN CARGO POR WHATSAPP',
    },
  },
  {
    id: 'gastronomia-qr',
    label: 'Gastronomía & Carta QR',
    patch: {
      promoBadge: 'ESPECIAL RESTAURANTES, BARES, CAFÉS & PIZZERÍAS',
      hookTitle: 'COMANDAS, SALÓN Y CARTA QR CON 0% DE COMISIÓN',
      slogan: 'Agilizá tus mesas, actualizá precios en 10 segundos desde el celular y recibí pedidos directos a cocina.',
      mainServices: [
        'Mapa de Mesas Interactivo y Mozos desde Celular/Tablet',
        'Comandas Directas a Cocina y Barra al Instante',
        'Carta Digital QR Autoadministrable sin Comisiones',
        'Módulo Delivery, Take-Away y Mitad/Mitad Pizzerías',
        'Arqueo de Caja por Turno y Facturación ARCA',
        'Reloj de Fichaje de Mozos y Cocina Integrado',
      ],
      callToAction: 'SOLICITÁ UNA DEMO DE 1 MINUTO PARA TU LOCAL GASTRONÓMICO',
    },
  },
  {
    id: 'fichaje-personal',
    label: 'Fichaje & Horas Personal',
    patch: {
      promoBadge: 'NUEVO SISTEMA DE ASISTENCIA & LIQUIDACIÓN DE HORAS',
      hookTitle: 'CONTROLÁ INGRESOS Y HORAS DE TU EQUIPO EN VIVO',
      slogan: 'Olvidate de anotar horarios en papel: tus empleados fichan con PIN y las horas se calculan solas en Google Sheets.',
      mainServices: [
        'Reloj de Fichaje Rápido con PIN Personal por Empleado',
        'Registro Exacto de Entrada, Descansos y Salida',
        'Vista Privada "Mis Horas" (Día, Semana, Quincena y Mes)',
        'Sincronización Automática en Tiempo Real con Google Sheets',
        'Exportación Directa a PDF y Excel para Liquidar Sueldos',
        'Funciona en Cualquier Tablet, PC o Celular del Local',
      ],
      callToAction: 'PEDÍ TU DEMO GRATUITA Y ORDENÁ LOS HORARIOS DE TU EQUIPO',
    },
  },
  {
    id: 'comercios-arca',
    label: 'Comercios, Stock & ARCA',
    patch: {
      promoBadge: 'FERRETERÍAS • REPUESTOS • INDUMENTARIA • ALMACENES',
      hookTitle: 'COBRÁ EN SEGUNDOS Y CONTROLÁ TU STOCK AL DÍA',
      slogan: 'Caja rápida con código de barras, listas de precios, cuentas corrientes y facturación electrónica ARCA en 1 clic.',
      mainServices: [
        'Punto de Venta Ágil con Lector de Código de Barras',
        'Facturación Electrónica ARCA (ex AFIP) A, B y C Oficial',
        'Control de Stock, Alertas de Faltantes y Talles/Colores',
        'Cuentas Corrientes de Clientes y Presupuestos PDF',
        'Catálogo Web Conectado a tu WhatsApp de Ventas',
        'Actualización Masiva de Precios por Proveedor o Rubro',
      ],
      callToAction: 'ESCRIBINOS Y DEJÁ ATRÁS LAS PLANILLAS Y EL CUADERNO',
    },
  },
  {
    id: 'webs-oficios-salud',
    label: 'Webs Empresas & Salud',
    patch: {
      promoBadge: 'PÁGINAS WEB PROFESIONALES & TURNEROS ONLINE 24/7',
      hookTitle: 'APARECÉ EN GOOGLE Y RECIBÍ CLIENTES TODOS LOS DÍAS',
      slogan: 'Sitios web rápidos y modernos para empresas de servicios, oficios, estudios profesionales y consultorios.',
      mainServices: [
        'Páginas Web Comerciales Adaptadas 100% a Celulares',
        'Posicionamiento SEO Local en Google para Río Cuarto',
        'Turnero Online 24/7 para Consultorios, Odontología y Estética',
        'Historias Clínicas Digitales y Recordatorios a Pacientes',
        'Galería de Trabajos Realizados y Formulario Directo',
        'Integración con WhatsApp e Instagram para Cerrar Ventas',
      ],
      callToAction: 'CONSULTÁ HOY Y PROFESIONALIZÁ LA PRESENCIA DE TU NEGOCIO',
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

  const applyPreset = async (patch: Partial<FlyerData>) => {
    const next = { ...flyerData, ...patch };
    setFlyerData(next);
    await onSaveConfig(next);
  };

  const handleDownloadPng = () => {
    const qrCanvas = hiddenQrRef.current?.querySelector('canvas') || null;
    exportFlyerAsPng(flyerData, theme, format, qrCanvas);
  };

  const adCopies = [
    {
      id: 'ig-ads',
      title: 'Texto para Anuncio de Instagram / Facebook Ads',
      text: `¿Todavía anotás pedidos, horarios o stock en cuadernos y planillas? 📒➡️💻\n\nEn Río Cuarto Web desarrollamos el sistema o la página web a la medida exacta de tu negocio:\n✅ Punto de venta rápido, control de stock y facturación ARCA (ex AFIP)\n✅ Comandas gastronómicas y Carta Digital QR con 0% de comisión\n✅ Reloj de fichaje de personal con cálculo automático de horas en Google Sheets\n✅ Páginas web comerciales y turneros online 24/7\n\nTrato directo con quienes lo programan (Anahí Gilardi & Enzo Girardi), instalación guiada y presupuesto sin cargo.\n\n📲 Pedí tu demo gratuita acá 👉 ${PUBLIC_SITE_URL}?utm_source=instagram&utm_medium=ads&utm_campaign=anuncio_principal`,
    },
    {
      id: 'reel-copy',
      title: 'Descripción para Reel / Post con Hashtags',
      text: `Así se ve un negocio ordenado y vendiendo sin fricciones 🚀\n\nDesarrollamos software y páginas web a medida en Río Cuarto y para todo el país:\n• Gastronomía, cafeterías y carta QR\n• Control de fichaje y horas de empleados\n• Comercios, indumentaria, ferreterías y facturación ARCA\n• Consultorios, turneros 24/7 y webs para empresas\n\nSin comisiones por venta. Soporte directo.\n💬 Comentá "DEMO" o entrá al link de nuestra bio: ${PUBLIC_SITE_URL}?utm_source=instagram&utm_medium=reel&utm_campaign=reel_organico\n\n#RioCuarto #Cordoba #SoftwareAMedida #PymesArgentina #PuntoDeVenta #FacturacionARCA #Gastronomia #ControlDePersonal #DiseñoWeb`,
    },
    {
      id: 'wa-difusion',
      title: 'Mensaje para Difusión / Prospección por WhatsApp',
      text: `¡Hola! ¿Cómo estás? Te escribimos de *Río Cuarto Web* (Anahí Gilardi y Enzo Girardi, programadores).\n\nEstamos ayudando a comercios y empresas locales a ordenar sus ventas y tiempos con sistemas hechos a medida (punto de venta, stock, facturación ARCA, carta digital QR, fichaje de horas de personal y páginas web comerciales), *sin comisiones mensuales por venta*.\n\nAcá podés ver ejemplos reales y pedir una demo gratuita de 1 minuto para tu rubro:\n👉 ${PUBLIC_SITE_URL}?utm_source=whatsapp&utm_medium=difusion&utm_campaign=difusion_directa`,
    },
    {
      id: 'wa-estado',
      title: 'Texto Corto para Estado de WhatsApp / Historia',
      text: `💻 ¿Querés automatizar tu comercio, controlar horas de tu personal o tener tu web profesional sin pagar comisiones? Pedí tu demo sin cargo en Río Cuarto Web 👉 ${PUBLIC_SITE_URL}?utm_source=whatsapp&utm_medium=estados&utm_campaign=estado_corto`,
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
      ? 'Story / Reel HD (1080×1920 px)'
      : format === 'square-post'
        ? 'Post Cuadrado HD (1080×1080 px)'
        : format === 'business-card'
          ? 'Tarjeta Comercial HD (1200×680 px)'
          : 'Banner Horizontal HD (1600×900 px)';

  return (
    <div className="space-y-6">
      {/* Hidden QR canvas used for crisp PNG composition */}
      <div ref={hiddenQrRef} className="hidden" aria-hidden="true">
        <QRCodeCanvas
          value={flyerData.qrUrl || `${PUBLIC_SITE_URL}?utm_source=qr_folleto&utm_medium=flyer_png&utm_campaign=flyer_descargado`}
          size={360}
          level="H"
          bgColor="#FFFFFF"
          fgColor="#1E1B1B"
          marginSize={1}
        />
      </div>

      {/* Quick Presets + HD PNG Download Bar */}
      <div className="bg-white border border-stone-300 rounded-3xl p-6 shadow-md space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-200 pb-4">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-[#1e1b1b] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#4a5d4a]" />
              <span>Plantillas Publicitarias por Rubro + Descarga PNG HD</span>
            </h2>
            <p className="text-xs text-stone-600 mt-0.5">
              Elegí un rubro para cargar el anuncio al instante y descargalo en alta definición listo para Instagram o WhatsApp.
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownloadPng}
            className="px-5 py-3 rounded-sm bg-[#4a5d4a] hover:bg-[#3b4b3b] text-white font-bold text-xs uppercase tracking-wider shadow-lg flex items-center gap-2 shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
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
              ⚡ {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Ready-to-copy Ad Texts */}
      <div className="bg-white border border-stone-300 rounded-3xl p-6 shadow-md space-y-4">
        <div className="border-b border-stone-200 pb-3">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#1e1b1b] flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-[#4a5d4a]" />
            <span>Textos Publicitarios Listos para Copiar y Publicar (con Links Medibles)</span>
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
