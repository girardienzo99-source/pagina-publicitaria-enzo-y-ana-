import React, { useEffect, useMemo, useState } from 'react';
import {
  Users,
  Search,
  MessageCircle,
  Plus,
  Download,
  Building2,
  MapPin,
  Sparkles,
  CheckCircle2,
  Clock,
  ExternalLink,
} from 'lucide-react';
import {
  createCrmLead,
  getLeads,
  getProspects,
  OFFICIAL_SPREADSHEET_URL,
  updateCrmLead,
  updateProspect,
  type AdChannel,
  type CrmLead,
  type CrmLeadStatus,
} from '../../lib/sheetsDb';
import type { CommercialProspect, ProspectStatus } from '../../data/prospectsData';
import { getWhatsAppUrl } from '../../lib/whatsapp';

const LEAD_STATUSES: CrmLeadStatus[] = [
  'Nuevo',
  'Contactado',
  'Demo Agendada',
  'Presupuesto Enviado',
  'Cerrado',
  'Seguimiento',
];

const PROSPECT_STATUSES: ProspectStatus[] = [
  'Pendiente',
  'Contactado',
  'Respondió',
  'Demo Enviada',
  'Cerrado',
  'Descartado',
];

const STATUS_BADGE: Record<string, string> = {
  Nuevo: 'bg-amber-100 text-amber-900 border-amber-300',
  Pendiente: 'bg-stone-100 text-stone-800 border-stone-300',
  Contactado: 'bg-sky-100 text-sky-900 border-sky-300',
  'Respondió': 'bg-indigo-100 text-indigo-900 border-indigo-300',
  'Demo Agendada': 'bg-purple-100 text-purple-900 border-purple-300',
  'Demo Enviada': 'bg-purple-100 text-purple-900 border-purple-300',
  'Presupuesto Enviado': 'bg-cyan-100 text-cyan-900 border-cyan-300',
  Cerrado: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  Seguimiento: 'bg-orange-100 text-orange-900 border-orange-300',
  Descartado: 'bg-stone-200 text-stone-500 border-stone-300',
};

function buildDirectClientWhatsApp(phoneRaw: string, text: string): string {
  let digits = phoneRaw.replace(/\D+/g, '');
  if (!digits) return getWhatsAppUrl(text, 'enzo');
  if (digits.startsWith('0')) digits = digits.slice(1);
  if (digits.length === 10 && !digits.startsWith('54')) {
    digits = `549${digits}`;
  } else if (digits.startsWith('54') && !digits.startsWith('549') && digits.length === 12) {
    digits = `549${digits.slice(2)}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

function downloadCsv(filename: string, rows: string[][]): void {
  const csv = rows
    .map(r => r.map(c => `"${String(c ?? '').replace(/"/g, '""')}"`).join(';'))
    .join('\r\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const AdminCrmTab: React.FC = () => {
  const [subTab, setSubTab] = useState<'leads' | 'prospects'>('leads');
  const [leads, setLeads] = useState<CrmLead[]>(() => getLeads());
  const [prospects, setProspects] = useState<CommercialProspect[]>(() => getProspects());
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [showNewForm, setShowNewForm] = useState(false);

  // Manual lead state
  const [newBusiness, setNewBusiness] = useState('');
  const [newContact, setNewContact] = useState('');
  const [newIndustry, setNewIndustry] = useState('Gastronomía');
  const [newChannel, setNewChannel] = useState<AdChannel>('instagram');
  const [newNotes, setNewNotes] = useState('');

  useEffect(() => {
    const refresh = () => {
      setLeads(getLeads());
      setProspects(getProspects());
    };
    window.addEventListener('rcw-db-updated', refresh);
    return () => window.removeEventListener('rcw-db-updated', refresh);
  }, []);

  const filteredLeads = useMemo(() => {
    return leads.filter(l => {
      if (statusFilter !== 'todos' && l.status !== statusFilter) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        l.business.toLowerCase().includes(q) ||
        l.contact.toLowerCase().includes(q) ||
        l.industry.toLowerCase().includes(q) ||
        l.notes.toLowerCase().includes(q) ||
        l.channel.toLowerCase().includes(q)
      );
    });
  }, [leads, search, statusFilter]);

  const filteredProspects = useMemo(() => {
    return prospects.filter(p => {
      if (statusFilter !== 'todos' && p.status !== statusFilter) return false;
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        p.nombre.toLowerCase().includes(q) ||
        p.rubro.toLowerCase().includes(q) ||
        p.direccion.toLowerCase().includes(q) ||
        p.telefono.toLowerCase().includes(q)
      );
    });
  }, [prospects, search, statusFilter]);

  const handleAddManualLead = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBusiness.trim() && !newContact.trim()) return;
    createCrmLead({
      source: 'Carga Manual CRM',
      business: newBusiness,
      contact: newContact,
      industry: newIndustry,
      channel: newChannel,
      notes: newNotes,
      estimate: 'Consultar',
    });
    setNewBusiness('');
    setNewContact('');
    setNewNotes('');
    setShowNewForm(false);
    setLeads(getLeads());
  };

  const handleExportLeadsCsv = () => {
    const header = [
      'Fecha', 'Estado', 'Origen', 'Canal', 'Campaña', 'Negocio', 'Contacto',
      'Rubro', 'Módulos', 'Modalidad', 'Consulta Cliente', 'Notas Internas', 'Responsable'
    ];
    const data = leads.map(l => [
      l.createdAt, l.status, l.source, l.channel, l.campaign, l.business, l.contact,
      l.industry, l.features.join(', '), l.estimate, l.notes, l.internalNotes, l.assignedTo
    ]);
    downloadCsv('consultas_crm_riocuarto_web.csv', [header, ...data]);
  };

  const newLeadsCount = leads.filter(l => l.status === 'Nuevo').length;
  const closedLeadsCount = leads.filter(l => l.status === 'Cerrado').length;
  const contactedProspectsCount = prospects.filter(p => p.status !== 'Pendiente').length;

  return (
    <div className="space-y-6">
      {/* KPI Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-bold uppercase text-stone-500">Consultas Entrantes</span>
          <div className="text-2xl font-bold text-[#1e1b1b] mt-1 font-mono">{leads.length}</div>
          <span className="text-[11px] text-[#4a5d4a] font-semibold">{newLeadsCount} nuevas sin responder</span>
        </div>
        <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-bold uppercase text-stone-500">En Demo / Presupuesto</span>
          <div className="text-2xl font-bold text-[#4a5d4a] mt-1 font-mono">
            {leads.filter(l => l.status === 'Demo Agendada' || l.status === 'Presupuesto Enviado').length}
          </div>
          <span className="text-[11px] text-stone-500">Oportunidades calientes</span>
        </div>
        <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-bold uppercase text-stone-500">Ventas Cerradas</span>
          <div className="text-2xl font-bold text-emerald-700 mt-1 font-mono">{closedLeadsCount}</div>
          <span className="text-[11px] text-emerald-700 font-semibold">Clientes confirmados</span>
        </div>
        <div className="bg-white border border-stone-200 rounded-2xl p-4 shadow-sm">
          <span className="text-[11px] font-bold uppercase text-stone-500">Prospección Río Cuarto</span>
          <div className="text-2xl font-bold text-[#1e1b1b] mt-1 font-mono">
            {contactedProspectsCount} / {prospects.length}
          </div>
          <span className="text-[11px] text-[#4a5d4a] font-semibold">Comercios locales contactados</span>
        </div>
      </div>

      {/* Mode Switcher + Actions */}
      <div className="bg-white border border-stone-300 rounded-3xl p-5 sm:p-6 shadow-md space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-200 pb-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setSubTab('leads');
                setStatusFilter('todos');
              }}
              className={`px-4 py-2.5 rounded-sm text-xs font-bold uppercase tracking-wider transition cursor-pointer flex items-center gap-2 ${
                subTab === 'leads'
                  ? 'bg-[#4a5d4a] text-white shadow-md'
                  : 'bg-[#fcf9f8] text-stone-700 border border-stone-300 hover:bg-stone-100'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>Consultas de la Web ({leads.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSubTab('prospects');
                setStatusFilter('todos');
              }}
              className={`px-4 py-2.5 rounded-sm text-xs font-bold uppercase tracking-wider transition cursor-pointer flex items-center gap-2 ${
                subTab === 'prospects'
                  ? 'bg-[#4a5d4a] text-white shadow-md'
                  : 'bg-[#fcf9f8] text-stone-700 border border-stone-300 hover:bg-stone-100'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>Prospección Activa Río Cuarto ({prospects.length})</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {subTab === 'leads' && (
              <>
                <button
                  type="button"
                  onClick={() => setShowNewForm(v => !v)}
                  className="px-3.5 py-2 rounded-sm bg-[#4a5d4a] hover:bg-[#3b4b3b] text-white text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Cargar Consulta</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportLeadsCsv}
                  className="px-3.5 py-2 rounded-sm bg-white hover:bg-stone-50 text-stone-800 border border-stone-300 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>CSV / Excel</span>
                </button>
              </>
            )}
            <a
              href={OFFICIAL_SPREADSHEET_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-sm bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Abrir Google Sheets</span>
            </a>
          </div>
        </div>

        {/* Manual Lead Form */}
        {showNewForm && subTab === 'leads' && (
          <form onSubmit={handleAddManualLead} className="bg-[#fcf9f8] border border-[#4a5d4a]/40 rounded-2xl p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#4a5d4a]">
              Registrar nueva consulta recibida por Instagram / WhatsApp / Teléfono
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <input
                type="text"
                value={newBusiness}
                onChange={e => setNewBusiness(e.target.value)}
                placeholder="Comercio o Cliente *"
                className="bg-white border border-stone-300 rounded-sm px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={newContact}
                onChange={e => setNewContact(e.target.value)}
                placeholder="WhatsApp / Teléfono *"
                className="bg-white border border-stone-300 rounded-sm px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={newIndustry}
                onChange={e => setNewIndustry(e.target.value)}
                placeholder="Rubro (ej. Cafetería)"
                className="bg-white border border-stone-300 rounded-sm px-3 py-2 text-xs"
              />
              <select
                value={newChannel}
                onChange={e => setNewChannel(e.target.value as AdChannel)}
                className="bg-white border border-stone-300 rounded-sm px-3 py-2 text-xs"
              >
                <option value="instagram">Canal: Instagram</option>
                <option value="whatsapp">Canal: WhatsApp</option>
                <option value="qr_folleto">Canal: QR Folleto</option>
                <option value="facebook">Canal: Facebook</option>
                <option value="google">Canal: Google</option>
                <option value="directo">Canal: Directo / Referido</option>
              </select>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={newNotes}
                onChange={e => setNewNotes(e.target.value)}
                placeholder="Qué sistema necesita o detalles conversados..."
                className="flex-1 bg-white border border-stone-300 rounded-sm px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="px-5 py-2 bg-[#4a5d4a] text-white text-xs font-bold uppercase tracking-wider rounded-sm cursor-pointer"
              >
                Guardar en CRM & Sheets
              </button>
            </div>
          </form>
        )}

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={
                subTab === 'leads'
                  ? 'Buscar por cliente, rubro, teléfono o canal...'
                  : 'Buscar entre los 20 negocios de Río Cuarto por nombre, calle o rubro...'
              }
              className="w-full bg-[#fcf9f8] border border-stone-300 rounded-sm pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-[#4a5d4a]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="bg-[#fcf9f8] border border-stone-300 rounded-sm px-3 py-2 text-xs font-semibold"
          >
            <option value="todos">Todos los estados</option>
            {(subTab === 'leads' ? LEAD_STATUSES : PROSPECT_STATUSES).map(st => (
              <option key={st} value={st}>
                Estado: {st}
              </option>
            ))}
          </select>
        </div>

        {/* LEADS LIST */}
        {subTab === 'leads' ? (
          filteredLeads.length === 0 ? (
            <div className="text-center py-12 bg-[#fcf9f8] rounded-2xl border border-dashed border-stone-300 space-y-2">
              <Sparkles className="w-7 h-7 text-[#4a5d4a] mx-auto" />
              <p className="text-sm font-bold text-[#1e1b1b]">Todavía no hay consultas en este filtro</p>
              <p className="text-xs text-stone-600 max-w-md mx-auto">
                Cada vez que un cliente complete el formulario rápido de portada, el cotizador o una propuesta PDF,
                aparecerá automáticamente acá y en la pestaña <strong>Consultas_CRM</strong> de Google Sheets.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredLeads.map(lead => {
                const replyMsg = `Hola${lead.business ? ` ${lead.business}` : ''}! Soy del equipo de Río Cuarto Web (Anahí y Enzo). Recibimos tu consulta sobre ${lead.industry || 'tu proyecto'}${lead.features.length ? ` (${lead.features.slice(0, 2).join(', ')})` : ''}. ¿Tenés unos minutos para que te mostremos una demo sin cargo?`;
                return (
                  <div
                    key={lead.id}
                    className="bg-[#fcf9f8] border border-stone-200 rounded-2xl p-4 sm:p-5 space-y-3 hover:border-[#4a5d4a]/50 transition"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${STATUS_BADGE[lead.status] || STATUS_BADGE.Nuevo}`}>
                          {lead.status}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#4a5d4a]/10 text-[#4a5d4a] text-[10px] font-bold uppercase">
                          Canal: {lead.channel}
                        </span>
                        <span className="text-xs text-stone-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {lead.createdAt} · {lead.source}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={lead.status}
                          onChange={e => {
                            updateCrmLead(lead.id, { status: e.target.value as CrmLeadStatus });
                            setLeads(getLeads());
                          }}
                          className="bg-white border border-stone-300 rounded-sm px-2.5 py-1.5 text-xs font-bold"
                        >
                          {LEAD_STATUSES.map(st => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>

                        <select
                          value={lead.assignedTo}
                          onChange={e => {
                            updateCrmLead(lead.id, { assignedTo: e.target.value });
                            setLeads(getLeads());
                          }}
                          className="bg-white border border-stone-300 rounded-sm px-2.5 py-1.5 text-xs"
                        >
                          <option value="Equipo">Atiende: Equipo</option>
                          <option value="Anahí">Atiende: Anahí</option>
                          <option value="Enzo">Atiende: Enzo</option>
                        </select>

                        <a
                          href={buildDirectClientWhatsApp(lead.contact, replyMsg)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => {
                            if (lead.status === 'Nuevo') {
                              updateCrmLead(lead.id, { status: 'Contactado' });
                              setLeads(getLeads());
                            }
                          }}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[#4a5d4a] hover:bg-[#3b4b3b] text-white text-xs font-bold uppercase tracking-wider"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Responder WhatsApp</span>
                        </a>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                      <div>
                        <strong className="text-[#1e1b1b] text-sm block">{lead.business || 'Cliente Web'}</strong>
                        <span className="text-stone-600 block">Contacto: {lead.contact || 'No indicado'}</span>
                        <span className="text-[#4a5d4a] font-semibold block">Rubro: {lead.industry}</span>
                      </div>
                      <div>
                        <span className="font-bold text-stone-600 block">Interés / Módulos:</span>
                        <span className="text-stone-800">
                          {lead.features.length ? lead.features.join(', ') : 'Consulta general'}
                        </span>
                        {lead.notes && (
                          <p className="mt-1 text-stone-600 italic">"{lead.notes}"</p>
                        )}
                      </div>
                      <div>
                        <input
                          type="text"
                          defaultValue={lead.internalNotes}
                          onBlur={e => {
                            if (e.target.value !== lead.internalNotes) {
                              updateCrmLead(lead.id, { internalNotes: e.target.value });
                              setLeads(getLeads());
                            }
                          }}
                          placeholder="Escribir nota interna (se guarda en Sheets)..."
                          className="w-full bg-white border border-stone-300 rounded-sm px-2.5 py-1.5 text-xs"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : (
          /* PROSPECTS LIST (20 NEGOCIOS RÍO CUARTO) */
          <div className="space-y-3">
            {filteredProspects.map(prosp => (
              <div
                key={prosp.id}
                className="bg-[#fcf9f8] border border-stone-200 rounded-2xl p-4 sm:p-5 space-y-3 hover:border-[#4a5d4a]/50 transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-[#4a5d4a] text-white text-[11px] font-bold flex items-center justify-center">
                      {prosp.num}
                    </span>
                    <strong className="text-sm font-bold text-[#1e1b1b]">{prosp.nombre}</strong>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#4a5d4a]/10 text-[#4a5d4a] text-[10px] font-bold uppercase">
                      {prosp.rubro}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${STATUS_BADGE[prosp.status] || STATUS_BADGE.Pendiente}`}>
                      {prosp.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={prosp.status}
                      onChange={e => {
                        updateProspect(prosp.num, { status: e.target.value as ProspectStatus });
                        setProspects(getProspects());
                      }}
                      className="bg-white border border-stone-300 rounded-sm px-2.5 py-1.5 text-xs font-bold"
                    >
                      {PROSPECT_STATUSES.map(st => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <a
                      href={buildDirectClientWhatsApp(prosp.telefono, prosp.mensaje)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        if (prosp.status === 'Pendiente') {
                          updateProspect(prosp.num, { status: 'Contactado' });
                          setProspects(getProspects());
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[#4a5d4a] hover:bg-[#3b4b3b] text-white text-xs font-bold uppercase tracking-wider shadow-sm"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Enviar Propuesta WhatsApp</span>
                    </a>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-stone-700">
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 text-stone-600">
                      <MapPin className="w-3.5 h-3.5 text-[#4a5d4a]" />
                      <span>{prosp.direccion} · Tel: <strong>{prosp.telefono}</strong> ({prosp.canal})</span>
                    </div>
                    <div>
                      <strong className="text-[#1e1b1b]">Oportunidad detectada:</strong> {prosp.friccion}
                    </div>
                    <div className="text-[#4a5d4a] font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>Demo ideal: {prosp.demo}</span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <textarea
                      rows={3}
                      defaultValue={prosp.mensaje}
                      onBlur={e => {
                        if (e.target.value !== prosp.mensaje) {
                          updateProspect(prosp.num, { mensaje: e.target.value });
                          setProspects(getProspects());
                        }
                      }}
                      className="w-full bg-white border border-stone-300 rounded-sm p-2 text-[11px] text-stone-800 leading-snug"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
