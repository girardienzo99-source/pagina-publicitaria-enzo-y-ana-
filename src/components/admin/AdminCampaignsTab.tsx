import React, { useEffect, useMemo, useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import {
  BarChart3,
  QrCode,
  Copy,
  Check,
  Download,
  Plus,
  ExternalLink,
  Activity,
} from 'lucide-react';
import {
  createAdCampaign,
  getAnalyticsEvents,
  getCampaigns,
  getLeads,
  PUBLIC_SITE_URL,
  type AdCampaign,
  type AdChannel,
} from '../../lib/sheetsDb';
import { exportCampaignQrPng } from '../../lib/flyerPngExporter';

const CHANNELS: { id: AdChannel; label: string }[] = [
  { id: 'instagram', label: 'Instagram (Reels / Stories / Bio)' },
  { id: 'qr_folleto', label: 'QR Folleto / Tarjeta Impresa' },
  { id: 'whatsapp', label: 'WhatsApp (Estados / Difusión)' },
  { id: 'facebook', label: 'Facebook / Marketplace' },
  { id: 'google', label: 'Google / Búsqueda Local' },
  { id: 'directo', label: 'Ingreso Directo' },
];

export const AdminCampaignsTab: React.FC = () => {
  const [campaigns, setCampaigns] = useState<AdCampaign[]>(() => getCampaigns());
  const [events, setEvents] = useState(() => getAnalyticsEvents());
  const [leads, setLeads] = useState(() => getLeads());
  const [selectedCampaign, setSelectedCampaign] = useState<AdCampaign>(() => getCampaigns()[0]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const qrWrapRef = useRef<HTMLDivElement>(null);

  // New campaign builder form
  const [name, setName] = useState('');
  const [source, setSource] = useState<AdChannel>('instagram');
  const [medium, setMedium] = useState('story_ads');
  const [slug, setSlug] = useState('');
  const [targetIndustry, setTargetIndustry] = useState('Multirrubro');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const refresh = () => {
      const nextCamps = getCampaigns();
      setCampaigns(nextCamps);
      setEvents(getAnalyticsEvents());
      setLeads(getLeads());
    };
    window.addEventListener('rcw-db-updated', refresh);
    return () => window.removeEventListener('rcw-db-updated', refresh);
  }, []);

  const channelMetrics = useMemo(() => {
    return CHANNELS.map(ch => {
      const chEvents = events.filter(e => e.source === ch.id);
      const chVisits = chEvents.filter(e => e.event === 'visita_web').length;
      const chWhatsApp = chEvents.filter(e => e.event.startsWith('clic_whatsapp')).length;
      const chLeads = leads.filter(l => l.channel === ch.id).length;
      return {
        ...ch,
        visits: chVisits,
        whatsappClicks: chWhatsApp,
        leads: chLeads,
        totalInteractions: chEvents.length,
      };
    });
  }, [events, leads]);

  const totalVisits = events.filter(e => e.event === 'visita_web').length;
  const totalWhatsAppClicks = events.filter(e => e.event.startsWith('clic_whatsapp')).length;

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      /* ignore */
    }
  };

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const created = createAdCampaign({
      name,
      source,
      medium,
      campaign: slug || name,
      targetIndustry,
      notes,
      baseUrl: PUBLIC_SITE_URL,
    });
    setCampaigns(getCampaigns());
    setSelectedCampaign(created);
    setName('');
    setSlug('');
    setNotes('');
  };

  const handleDownloadSelectedQr = () => {
    if (!selectedCampaign || !qrWrapRef.current) return;
    const canvas = qrWrapRef.current.querySelector('canvas');
    if (!canvas) return;
    exportCampaignQrPng(canvas, selectedCampaign.name, selectedCampaign.targetIndustry);
  };

  return (
    <div className="space-y-6">
      {/* Analytics Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-bold uppercase text-stone-500">Visitas Medidas</span>
          <div className="text-2xl font-bold text-[#1e1b1b] mt-1 font-mono">{totalVisits}</div>
          <span className="text-[11px] text-stone-500">Sesiones con origen registrado</span>
        </div>
        <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-bold uppercase text-stone-500">Clics a WhatsApp</span>
          <div className="text-2xl font-bold text-[#4a5d4a] mt-1 font-mono">{totalWhatsAppClicks}</div>
          <span className="text-[11px] text-[#4a5d4a] font-semibold">Aperturas directas de chat</span>
        </div>
        <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-bold uppercase text-stone-500">Consultas / Formularios</span>
          <div className="text-2xl font-bold text-[#1e1b1b] mt-1 font-mono">{leads.length}</div>
          <span className="text-[11px] text-stone-500">Guardadas en CRM & Sheets</span>
        </div>
        <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-bold uppercase text-stone-500">Campañas QR / UTM</span>
          <div className="text-2xl font-bold text-[#4a5d4a] mt-1 font-mono">{campaigns.length}</div>
          <span className="text-[11px] text-stone-500">Links listos para publicar</span>
        </div>
      </div>

      {/* Attribution by Channel */}
      <div className="bg-white border border-stone-300 rounded-3xl p-6 shadow-md space-y-4">
        <div className="flex items-center justify-between border-b border-stone-200 pb-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[#1e1b1b] flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#4a5d4a]" />
            <span>Rendimiento por Canal Publicitario</span>
          </h2>
          <span className="text-[11px] text-stone-500">Sincronizado con Analitica_Publicidad</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 text-stone-500 uppercase text-[10px]">
                <th className="py-2 pr-4">Canal</th>
                <th className="py-2 px-3 text-center">Visitas</th>
                <th className="py-2 px-3 text-center">Clics WhatsApp</th>
                <th className="py-2 px-3 text-center">Consultas CRM</th>
                <th className="py-2 pl-3 text-center">Interacciones Totales</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {channelMetrics.map(row => (
                <tr key={row.id} className="hover:bg-[#fcf9f8]">
                  <td className="py-2.5 pr-4 font-bold text-[#1e1b1b]">{row.label}</td>
                  <td className="py-2.5 px-3 text-center font-mono">{row.visits}</td>
                  <td className="py-2.5 px-3 text-center font-mono text-[#4a5d4a] font-bold">{row.whatsappClicks}</td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold">{row.leads}</td>
                  <td className="py-2.5 pl-3 text-center font-mono text-stone-600">{row.totalInteractions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Campaign Builder + Printable QR Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-5">
          {/* Existing Campaigns */}
          <div className="bg-white border border-stone-300 rounded-3xl p-6 shadow-md space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#1e1b1b] flex items-center gap-2">
              <QrCode className="w-4 h-4 text-[#4a5d4a]" />
              <span>Tus Enlaces de Campaña Medibles (UTM + QR)</span>
            </h3>
            <p className="text-xs text-stone-600">
              Usá estos enlaces en tu biografía de Instagram, anuncios, estados o códigos QR impresos para saber exactamente de qué publicidad vino cada cliente.
            </p>

            <div className="space-y-2.5">
              {campaigns.map(camp => {
                const isSelected = selectedCampaign?.id === camp.id;
                return (
                  <div
                    key={camp.id}
                    onClick={() => setSelectedCampaign(camp)}
                    className={`p-3.5 rounded-2xl border cursor-pointer transition space-y-2 ${
                      isSelected
                        ? 'bg-[#4a5d4a]/10 border-[#4a5d4a] shadow-sm'
                        : 'bg-[#fcf9f8] border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <strong className="text-xs font-bold text-[#1e1b1b] block">{camp.name}</strong>
                        <span className="text-[11px] text-[#4a5d4a] font-semibold">
                          Canal: {camp.source} · Rubro: {camp.targetIndustry}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            void handleCopy(camp.id, camp.url);
                          }}
                          className="px-3 py-1.5 rounded-sm bg-white border border-stone-300 hover:bg-stone-50 text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          {copiedId === camp.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-700" />
                              <span>Copiado</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copiar Link</span>
                            </>
                          )}
                        </button>
                        <a
                          href={camp.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={e => e.stopPropagation()}
                          className="p-1.5 rounded-sm bg-white border border-stone-300 hover:bg-stone-50 text-stone-700"
                          title="Abrir enlace"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                    <div className="text-[11px] font-mono text-stone-500 break-all bg-white px-2.5 py-1.5 rounded border border-stone-200">
                      {camp.url}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* New Campaign Form */}
          <form onSubmit={handleCreateCampaign} className="bg-white border border-stone-300 rounded-3xl p-6 shadow-md space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#4a5d4a] flex items-center gap-1.5">
              <Plus className="w-4 h-4" />
              <span>Crear Nueva Campaña o QR Medible</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Nombre (ej. Folleto Cafeterías Centro) *"
                className="bg-[#fcf9f8] border border-stone-300 rounded-sm px-3 py-2.5 text-xs"
              />
              <select
                value={source}
                onChange={e => setSource(e.target.value as AdChannel)}
                className="bg-[#fcf9f8] border border-stone-300 rounded-sm px-3 py-2.5 text-xs font-semibold"
              >
                <option value="instagram">Fuente: Instagram</option>
                <option value="qr_folleto">Fuente: QR Impreso / Folleto</option>
                <option value="whatsapp">Fuente: WhatsApp</option>
                <option value="facebook">Fuente: Facebook</option>
                <option value="google">Fuente: Google</option>
              </select>
              <input
                type="text"
                value={medium}
                onChange={e => setMedium(e.target.value)}
                placeholder="Formato (ej. reel, story, folleto, estado)"
                className="bg-[#fcf9f8] border border-stone-300 rounded-sm px-3 py-2.5 text-xs"
              />
              <input
                type="text"
                value={targetIndustry}
                onChange={e => setTargetIndustry(e.target.value)}
                placeholder="Rubro objetivo (ej. Gastronomía)"
                className="bg-[#fcf9f8] border border-stone-300 rounded-sm px-3 py-2.5 text-xs"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={slug}
                onChange={e => setSlug(e.target.value)}
                placeholder="Código corto opcional (ej. promo_diciembre)"
                className="flex-1 bg-[#fcf9f8] border border-stone-300 rounded-sm px-3 py-2.5 text-xs"
              />
              <button
                type="submit"
                className="px-5 py-2.5 bg-[#4a5d4a] hover:bg-[#3b4b3b] text-white text-xs font-bold uppercase tracking-wider rounded-sm cursor-pointer"
              >
                Generar Link & QR
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Printable QR Card + Recent Events */}
        <div className="lg:col-span-5 space-y-5">
          {selectedCampaign && (
            <div className="bg-white border-2 border-[#4a5d4a] rounded-3xl p-6 shadow-xl text-center space-y-4">
              <span className="inline-block px-3 py-1 rounded-full bg-[#4a5d4a]/10 text-[#4a5d4a] text-[10px] font-bold uppercase tracking-wider">
                QR Listo para Imprimir o Compartir
              </span>
              <h3 className="font-editorial text-xl font-bold text-[#1e1b1b]">
                {selectedCampaign.name}
              </h3>

              <div
                ref={qrWrapRef}
                className="inline-flex p-4 bg-white rounded-2xl border-2 border-stone-200 shadow-inner"
              >
                <QRCodeCanvas
                  value={selectedCampaign.url}
                  size={240}
                  level="H"
                  bgColor="#FFFFFF"
                  fgColor="#1E1B1B"
                  marginSize={2}
                />
              </div>

              <p className="text-xs text-stone-600">
                Cada vez que alguien escanee este QR, entrará a la web y quedará registrado bajo la campaña{' '}
                <strong className="text-[#4a5d4a]">{selectedCampaign.campaign}</strong>.
              </p>

              <button
                type="button"
                onClick={handleDownloadSelectedQr}
                className="w-full py-3.5 px-4 bg-[#4a5d4a] hover:bg-[#3b4b3b] text-white text-xs font-bold uppercase tracking-wider rounded-sm shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Descargar Cartel QR en Alta Calidad (.PNG)</span>
              </button>
            </div>
          )}

          {/* Recent Events Feed */}
          <div className="bg-white border border-stone-300 rounded-3xl p-5 shadow-md space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#1e1b1b] flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-[#4a5d4a]" />
              <span>Últimas Interacciones Registradas</span>
            </h4>
            {events.length === 0 ? (
              <p className="text-xs text-stone-500">Las visitas y clics irán apareciendo acá en tiempo real.</p>
            ) : (
              <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                {events
                  .slice(-12)
                  .reverse()
                  .map((ev, idx) => (
                    <div
                      key={`${ev.timestamp}-${idx}`}
                      className="text-[11px] bg-[#fcf9f8] border border-stone-200 rounded-lg px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <div>
                        <strong className="text-[#1e1b1b]">{ev.event}</strong>
                        {ev.detail && <span className="text-stone-600"> · {ev.detail}</span>}
                        <span className="block text-[10px] text-[#4a5d4a] font-semibold">
                          Canal: {ev.source} ({ev.device})
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-stone-500 shrink-0">
                        {ev.timestamp.split(' ')[1] || ev.timestamp}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
