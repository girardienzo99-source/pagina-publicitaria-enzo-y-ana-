import React, { useState } from 'react';
import {
  Send,
  CheckCircle2,
  MessageCircle,
  Sparkles,
  Clock,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import { submitLead } from '../lib/leads';
import { getWhatsAppUrl } from '../lib/whatsapp';
import { trackAdEvent } from '../lib/sheetsDb';

const QUICK_TOPICS = [
  'Punto de Venta & Stock',
  'Facturación ARCA',
  'Investigación de Ciberdelitos',
  'Asesoramiento & Ciberseguridad',
  'Carta Digital QR / Gastronomía',
  'Fichaje & Horas de Personal',
  'Página Web Comercial',
  'Turnero & Historias Clínicas',
];

const RUBRO_OPTIONS = [
  'Gastronomía / Bar / Cafetería / Pizzería',
  'Investigación de Ciberdelitos / Estafa Digital / Estudio Jurídico',
  'Asesoramiento Tecnológico / Auditoría de Ciberseguridad',
  'Control de Personal / Fichaje de Horas',
  'Página Web para Oficios / Servicios / Estudio',
  'Tienda de Ropa / Calzado / Accesorios',
  'Ferretería / Repuestos / Corralón / Taller',
  'Consultorio Médico / Odontología / Estética',
  'Supermercado / Almacén / Distribuidora',
  'Otro rubro comercial, empresa o particular',
];

export const QuickLeadFormSection: React.FC = () => {
  const [business, setBusiness] = useState('');
  const [contact, setContact] = useState('');
  const [industry, setIndustry] = useState(RUBRO_OPTIONS[0]);
  const [selectedTopics, setSelectedTopics] = useState<string[]>(['Punto de Venta & Stock']);
  const [notes, setNotes] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [validationError, setValidationError] = useState('');

  const toggleTopic = (topic: string) => {
    setSelectedTopics(prev =>
      prev.includes(topic) ? prev.filter(t => t !== topic) : [...prev, topic],
    );
  };

  const buildWhatsAppSummary = (recipientName: string) => {
    const lines = [
      `Hola ${recipientName}! Dejé una consulta en la web de Río Cuarto Web:`,
      business ? `🏢 *Negocio:* ${business}` : '',
      contact ? `📱 *Contacto:* ${contact}` : '',
      `📌 *Rubro:* ${industry}`,
      selectedTopics.length ? `⚙️ *Interés:* ${selectedTopics.join(', ')}` : '',
      notes ? `📝 *Consulta:* ${notes}` : '',
      `¿Podemos coordinar una demo o presupuesto sin cargo?`,
    ].filter(Boolean);
    return lines.join('\n');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!business.trim() && !contact.trim()) {
      setValidationError('Ingresá tu nombre/comercio y tu número de WhatsApp para poder responderte.');
      return;
    }
    if (!contact.trim()) {
      setValidationError('Dejanos tu número de WhatsApp o teléfono de contacto.');
      return;
    }

    setValidationError('');
    setIsSubmitting(true);
    await submitLead({
      source: 'portada',
      business: business.trim() || 'Consulta Web',
      contact: contact.trim(),
      industry,
      features: selectedTopics,
      timeline: 'A coordinar',
      estimate: 'Consultar',
      notes: notes.trim(),
      website: honeypot,
    });
    setIsSubmitting(false);
    setIsSubmitted(true);
  };

  return (
    <section
      id="solicitar-demo"
      aria-labelledby="quick-lead-title"
      className="scroll-mt-24 bg-white border-2 border-[#4a5d4a]/30 rounded-3xl p-6 sm:p-10 lg:p-12 shadow-xl"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Left value column */}
        <div className="lg:col-span-5 space-y-5">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#4a5d4a]/10 text-[#4a5d4a] border border-[#4a5d4a]/20 text-[11px] font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Asesoramiento & Demo Gratuita
          </span>

          <h2
            id="quick-lead-title"
            className="font-editorial text-3xl sm:text-4xl font-bold text-[#1e1b1b] tracking-tight leading-tight"
          >
            Pedí tu demo o presupuesto a medida en 30 segundos.
          </h2>

          <p className="text-sm text-[#1e1b1b]/75 leading-relaxed">
            Dejanos tus datos y qué necesitás resolver. Tu consulta queda registrada al instante para{' '}
            <strong className="text-[#1e1b1b]">Anahí Gilardi y Enzo Girardi</strong> y te enviamos una muestra
            adaptada a tu rubro sin compromiso.
          </p>

          <ul className="space-y-3 pt-2 text-xs sm:text-sm text-[#1e1b1b]/85">
            <li className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#4a5d4a]/10 text-[#4a5d4a] flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </span>
              <span>Respuesta directa de los programadores en el día</span>
            </li>
            <li className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded-full bg-[#4a5d4a]/10 text-[#4a5d4a] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </span>
              <span>Sin comisiones mensuales por venta ni contratos atados</span>
            </li>
          </ul>
        </div>

        {/* Right form / confirmation */}
        <div className="lg:col-span-7">
          {isSubmitted ? (
            <div className="bg-[#fcf9f8] border-2 border-[#4a5d4a] rounded-2xl p-6 sm:p-8 space-y-5 text-center">
              <div className="w-14 h-14 rounded-full bg-[#4a5d4a]/15 text-[#4a5d4a] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h3 className="font-editorial text-2xl font-bold text-[#1e1b1b]">
                  ¡Consulta registrada con éxito!
                </h3>
                <p className="text-xs sm:text-sm text-[#1e1b1b]/75 max-w-md mx-auto">
                  Ya guardamos tu pedido para <strong>{business || industry}</strong>. Si querés adelantar y ver una
                  demo ahora mismo, tocá cualquiera de los botones para abrir WhatsApp con tu consulta ya redactada:
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                <a
                  href={getWhatsAppUrl(buildWhatsAppSummary('Anahí'), 'anahi')}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackAdEvent('clic_whatsapp_anahi', 'Post-formulario portada')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#4a5d4a] hover:bg-[#3b4b3b] text-white px-6 py-3.5 min-h-[46px] rounded-sm font-bold text-xs uppercase tracking-wider shadow-md transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  Enviar a Anahí por WhatsApp
                </a>
                <a
                  href={getWhatsAppUrl(buildWhatsAppSummary('Enzo'), 'enzo')}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackAdEvent('clic_whatsapp_enzo', 'Post-formulario portada')}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border border-[#4a5d4a] text-[#4a5d4a] hover:bg-[#4a5d4a]/10 px-6 py-3.5 min-h-[46px] rounded-sm font-bold text-xs uppercase tracking-wider transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  Enviar a Enzo por WhatsApp
                </a>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsSubmitted(false);
                  setBusiness('');
                  setNotes('');
                }}
                className="text-xs font-semibold text-stone-500 hover:text-[#4a5d4a] underline cursor-pointer"
              >
                Enviar otra consulta
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="bg-[#fcf9f8] border border-stone-200 rounded-2xl p-5 sm:p-7 space-y-4" noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="lead-business" className="block text-xs font-bold text-[#1e1b1b] mb-1">
                    Tu Nombre o Comercio *
                  </label>
                  <input
                    id="lead-business"
                    type="text"
                    value={business}
                    onChange={e => setBusiness(e.target.value)}
                    placeholder="Ej: Marcos — Cafetería Centro"
                    className="w-full bg-white border border-stone-300 rounded-sm px-3.5 py-2.5 text-sm text-[#1e1b1b] placeholder-stone-400 focus:outline-none focus:border-[#4a5d4a] min-h-[44px]"
                  />
                </div>
                <div>
                  <label htmlFor="lead-contact" className="block text-xs font-bold text-[#1e1b1b] mb-1">
                    Tu WhatsApp / Teléfono *
                  </label>
                  <input
                    id="lead-contact"
                    type="tel"
                    value={contact}
                    onChange={e => setContact(e.target.value)}
                    placeholder="Ej: 358 430-2024"
                    className="w-full bg-white border border-stone-300 rounded-sm px-3.5 py-2.5 text-sm text-[#1e1b1b] placeholder-stone-400 focus:outline-none focus:border-[#4a5d4a] min-h-[44px]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="lead-industry" className="block text-xs font-bold text-[#1e1b1b] mb-1">
                  Rubro de tu negocio
                </label>
                <select
                  id="lead-industry"
                  value={industry}
                  onChange={e => setIndustry(e.target.value)}
                  className="w-full bg-white border border-stone-300 rounded-sm px-3.5 py-2.5 text-sm text-[#1e1b1b] focus:outline-none focus:border-[#4a5d4a] min-h-[44px]"
                >
                  {RUBRO_OPTIONS.map(opt => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-xs font-bold text-[#1e1b1b] mb-1.5">
                  ¿Qué te interesa incorporar? (podés marcar varios)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_TOPICS.map(topic => {
                    const active = selectedTopics.includes(topic);
                    return (
                      <button
                        key={topic}
                        type="button"
                        onClick={() => toggleTopic(topic)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                          active
                            ? 'bg-[#4a5d4a] text-white border-[#4a5d4a] shadow-sm'
                            : 'bg-white text-[#1e1b1b]/75 border-stone-300 hover:border-[#4a5d4a]'
                        }`}
                      >
                        {active ? '✓ ' : '+ '}
                        {topic}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label htmlFor="lead-notes" className="block text-xs font-bold text-[#1e1b1b] mb-1">
                  Comentario opcional
                </label>
                <textarea
                  id="lead-notes"
                  rows={2}
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Contanos brevemente cómo trabajan hoy o qué quieren mejorar..."
                  className="w-full bg-white border border-stone-300 rounded-sm px-3.5 py-2 text-sm text-[#1e1b1b] placeholder-stone-400 focus:outline-none focus:border-[#4a5d4a]"
                />
              </div>

              {/* Anti-spam honeypot */}
              <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
                <label htmlFor="lead-hp-site">Sitio web</label>
                <input
                  id="lead-hp-site"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={e => setHoneypot(e.target.value)}
                />
              </div>

              {validationError && (
                <p role="alert" className="text-xs font-bold text-red-700 bg-red-50 border border-red-200 px-3 py-2 rounded-sm">
                  {validationError}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 px-6 bg-[#4a5d4a] hover:bg-[#3b4b3b] disabled:opacity-60 text-white font-bold text-xs sm:text-sm uppercase tracking-wider rounded-sm shadow-lg transition flex items-center justify-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>{isSubmitting ? 'Registrando consulta…' : 'Solicitar Demo y Presupuesto Sin Cargo'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};
