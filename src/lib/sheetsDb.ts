import { initialProspects, type CommercialProspect, type ProspectStatus } from '../data/prospectsData';
import type { FlyerData } from '../types';
import codeGsRaw from '../../google-apps-script/Code.gs?raw';

export const OFFICIAL_SPREADSHEET_ID = '1cPvJEj5ZoZ9GpOIzJkU8ErUKV8z3tHCDHi9u9Y2-5ZQ';
export const OFFICIAL_SPREADSHEET_URL = `https://docs.google.com/spreadsheets/d/${OFFICIAL_SPREADSHEET_ID}/edit`;
export const OFFICIAL_APPS_SCRIPT_CODE = codeGsRaw;
export const PUBLIC_SITE_URL = 'https://riocuarto-web-chi.vercel.app/';

export type CrmLeadStatus =
  | 'Nuevo'
  | 'Contactado'
  | 'Demo Agendada'
  | 'Presupuesto Enviado'
  | 'Cerrado'
  | 'Seguimiento';

export type AdChannel = 'instagram' | 'qr_folleto' | 'whatsapp' | 'facebook' | 'google' | 'directo';

export interface CrmLead {
  id: string;
  createdAt: string;
  updatedAt: string;
  status: CrmLeadStatus;
  source: string;
  channel: AdChannel;
  campaign: string;
  business: string;
  contact: string;
  industry: string;
  features: string[];
  timeline: string;
  estimate: string;
  notes: string;
  internalNotes: string;
  assignedTo: string;
}

export interface AdCampaign {
  id: string;
  createdAt: string;
  name: string;
  source: AdChannel;
  medium: string;
  campaign: string;
  targetIndustry: string;
  url: string;
  notes: string;
}

export interface AdAnalyticsEvent {
  timestamp: string;
  event: string;
  source: AdChannel;
  medium: string;
  campaign: string;
  detail: string;
  device: string;
  page: string;
}

export interface SheetsConnectorConfig {
  webhookUrl: string;
  spreadsheetUrl: string;
  lastSyncAt: string;
}

interface QueuedSyncOperation {
  id: string;
  action: 'upsert_lead' | 'upsert_prospect' | 'upsert_campaign' | 'log_event' | 'save_config';
  data: Record<string, unknown>;
}

const KEYS = {
  LEADS: 'rcw_crm_leads_v2',
  PROSPECTS: 'rcw_crm_prospects_v2',
  CAMPAIGNS: 'rcw_ad_campaigns_v3',
  ANALYTICS: 'rcw_ad_analytics_v2',
  QUEUE: 'rcw_sheets_sync_queue_v2',
  CONNECTOR: 'rcw_sheets_connector_v2',
  ATTRIBUTION: 'rcw_session_attribution_v2',
  VISIT_LOGGED: 'rcw_session_visit_logged_v2',
} as const;

export const DEFAULT_CAMPAIGNS: AdCampaign[] = [
  {
    id: 'camp-ig-bio',
    createdAt: '10/12/2026 22:00',
    name: 'Biografía & Reels Instagram',
    source: 'instagram',
    medium: 'social',
    campaign: 'bio_reels_2026',
    targetIndustry: 'Multirrubro',
    url: `${PUBLIC_SITE_URL}?utm_source=instagram&utm_medium=social&utm_campaign=bio_reels_2026`,
    notes: 'Link principal para perfil de Instagram y Reels',
  },
  {
    id: 'camp-qr-centro',
    createdAt: '10/12/2026 22:00',
    name: 'Folleto Impreso & Tarjeta QR',
    source: 'qr_folleto',
    medium: 'impreso',
    campaign: 'folleto_centro_rc',
    targetIndustry: 'Comercios Río Cuarto',
    url: `${PUBLIC_SITE_URL}?utm_source=qr_folleto&utm_medium=impreso&utm_campaign=folleto_centro_rc`,
    notes: 'Código QR para flyers físicos en locales del centro',
  },
  {
    id: 'camp-wa-estados',
    createdAt: '10/12/2026 22:00',
    name: 'Estados & Difusión WhatsApp',
    source: 'whatsapp',
    medium: 'estados',
    campaign: 'estados_promo_demo',
    targetIndustry: 'Pymes y Comercios',
    url: `${PUBLIC_SITE_URL}?utm_source=whatsapp&utm_medium=estados&utm_campaign=estados_promo_demo`,
    notes: 'Para compartir en estados de Anahí y Enzo',
  },
  {
    id: 'camp-gastro',
    createdAt: '10/12/2026 22:00',
    name: 'Campaña Gastronomía, Bares & Cafés',
    source: 'instagram',
    medium: 'story_ads',
    campaign: 'gastronomia_pos_qr',
    targetIndustry: 'Gastronomía',
    url: `${PUBLIC_SITE_URL}?utm_source=instagram&utm_medium=story_ads&utm_campaign=gastronomia_pos_qr`,
    notes: 'Anuncio enfocado en comandas, salón y carta QR sin comisiones',
  },
  {
    id: 'camp-fichaje',
    createdAt: '10/12/2026 22:00',
    name: 'Campaña Fichaje & Control de Horas',
    source: 'instagram',
    medium: 'feed_ads',
    campaign: 'fichaje_personal_2026',
    targetIndustry: 'Empresas con Personal',
    url: `${PUBLIC_SITE_URL}?utm_source=instagram&utm_medium=feed_ads&utm_campaign=fichaje_personal_2026`,
    notes: 'Nuevo sistema de ingreso/egreso con PIN y cálculo automático en Sheets',
  },
  {
    id: 'camp-ciberdelitos',
    createdAt: '22/12/2026 12:00',
    name: 'Campaña Investigación Ciberdelitos & Asesoría IT',
    source: 'instagram',
    medium: 'post_ads',
    campaign: 'ciberdelitos_asesoria_2026',
    targetIndustry: 'Empresas, Estudios Jurídicos y Particulares',
    url: `${PUBLIC_SITE_URL}?utm_source=instagram&utm_medium=post_ads&utm_campaign=ciberdelitos_asesoria_2026`,
    notes: 'Investigación técnica de estafas virtuales, evidencia OSINT y asesoramiento en ciberseguridad',
  },
];

export function formatArTimestamp(date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('es-AR', {
      timeZone: 'America/Argentina/Cordoba',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    })
      .format(date)
      .replace(',', '');
  } catch {
    return date.toLocaleString('es-AR');
  }
}

function readJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJsonStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('rcw-db-updated'));
    }
  } catch {
    /* ignore storage quota errors */
  }
}

export function normalizeChannel(raw?: string | null): AdChannel {
  const val = (raw || '').toLowerCase().trim();
  if (val.includes('insta') || val === 'ig') return 'instagram';
  if (val.includes('qr') || val.includes('folleto') || val.includes('impreso') || val.includes('flyer')) return 'qr_folleto';
  if (val.includes('whats') || val === 'wa') return 'whatsapp';
  if (val.includes('face') || val === 'fb') return 'facebook';
  if (val.includes('goog') || val.includes('maps')) return 'google';
  return 'directo';
}

export interface SessionAttribution {
  source: AdChannel;
  medium: string;
  campaign: string;
}

export function captureAttributionOnLoad(): SessionAttribution {
  if (typeof window === 'undefined') {
    return { source: 'directo', medium: 'organico', campaign: '' };
  }

  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get('utm_source') || params.get('ref') || params.get('origen');
    const utmMedium = params.get('utm_medium') || '';
    const utmCampaign = params.get('utm_campaign') || '';

    if (utmSource || utmCampaign) {
      const fresh: SessionAttribution = {
        source: normalizeChannel(utmSource || 'qr_folleto'),
        medium: utmMedium || 'campana',
        campaign: utmCampaign || 'general',
      };
      sessionStorage.setItem(KEYS.ATTRIBUTION, JSON.stringify(fresh));
      return fresh;
    }

    const existing = sessionStorage.getItem(KEYS.ATTRIBUTION);
    if (existing) {
      return JSON.parse(existing) as SessionAttribution;
    }

    const ref = document.referrer || '';
    const inferred: SessionAttribution = {
      source: ref ? normalizeChannel(ref) : 'directo',
      medium: ref ? 'referido' : 'organico',
      campaign: '',
    };
    sessionStorage.setItem(KEYS.ATTRIBUTION, JSON.stringify(inferred));
    return inferred;
  } catch {
    return { source: 'directo', medium: 'organico', campaign: '' };
  }
}

export function getConnectorConfig(): SheetsConnectorConfig {
  const envWebhook = (import.meta.env.VITE_GOOGLE_SHEETS_WEBHOOK_URL as string | undefined) || '';
  const envDocUrl = (import.meta.env.VITE_GOOGLE_SHEETS_DOCUMENT_URL as string | undefined) || OFFICIAL_SPREADSHEET_URL;
  const stored = readJsonStorage<Partial<SheetsConnectorConfig>>(KEYS.CONNECTOR, {});
  return {
    webhookUrl: (stored.webhookUrl ?? envWebhook).trim(),
    spreadsheetUrl: (stored.spreadsheetUrl || envDocUrl || OFFICIAL_SPREADSHEET_URL).trim(),
    lastSyncAt: stored.lastSyncAt || '',
  };
}

export function saveConnectorConfig(patch: Partial<SheetsConnectorConfig>): SheetsConnectorConfig {
  const next = { ...getConnectorConfig(), ...patch };
  writeJsonStorage(KEYS.CONNECTOR, next);
  return next;
}

function enqueueOperation(action: QueuedSyncOperation['action'], data: Record<string, unknown>): void {
  const queue = readJsonStorage<QueuedSyncOperation[]>(KEYS.QUEUE, []);
  const opId = `${action}:${String(data.id || data.num || data.key || Date.now())}`;
  // Deduplicate rapid updates to the same entity before flush
  const filtered =
    action === 'log_event'
      ? queue
      : queue.filter(item => item.id !== opId);
  filtered.push({ id: opId, action, data });
  writeJsonStorage(KEYS.QUEUE, filtered.slice(-300));
  void flushSyncQueue();
}

export function getPendingQueueCount(): number {
  return readJsonStorage<QueuedSyncOperation[]>(KEYS.QUEUE, []).length;
}

let isFlushing = false;

export async function flushSyncQueue(): Promise<{ ok: boolean; synced: number; error?: string }> {
  const { webhookUrl } = getConnectorConfig();
  const queue = readJsonStorage<QueuedSyncOperation[]>(KEYS.QUEUE, []);
  if (!webhookUrl) {
    return { ok: false, synced: 0, error: 'Falta activar la URL del conector Apps Script (/exec).' };
  }
  if (queue.length === 0) {
    return { ok: true, synced: 0 };
  }
  if (isFlushing) {
    return { ok: true, synced: 0 };
  }

  isFlushing = true;
  try {
    const batch = queue.slice(0, 50);
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'batch_sync',
        operations: batch.map(({ action, data }) => ({ action, data })),
      }),
      keepalive: true,
    });

    if (!response.ok) {
      return { ok: false, synced: 0, error: `HTTP ${response.status}` };
    }

    const result = (await response.json().catch(() => ({ ok: true }))) as { ok?: boolean; error?: string };
    if (result.ok === false) {
      return { ok: false, synced: 0, error: result.error || 'Error en Apps Script' };
    }

    const sentIds = new Set(batch.map(b => b.id));
    const remaining = readJsonStorage<QueuedSyncOperation[]>(KEYS.QUEUE, []).filter(item => !sentIds.has(item.id));
    writeJsonStorage(KEYS.QUEUE, remaining);
    saveConnectorConfig({ lastSyncAt: formatArTimestamp() });
    return { ok: true, synced: batch.length };
  } catch (err) {
    return { ok: false, synced: 0, error: err instanceof Error ? err.message : 'Sin conexión' };
  } finally {
    isFlushing = false;
  }
}

export async function testSheetsConnection(customUrl?: string): Promise<{ ok: boolean; message: string }> {
  const url = (customUrl ?? getConnectorConfig().webhookUrl).trim();
  if (!url) {
    return { ok: false, message: 'Pegá primero la URL de implementación de Google Apps Script que termina en /exec.' };
  }
  try {
    const sep = url.includes('?') ? '&' : '?';
    const res = await fetch(`${url}${sep}action=ping`, { method: 'GET' });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; title?: string; error?: string };
    if (res.ok && data.ok) {
      return { ok: true, message: `Conectado en vivo con "${data.title || 'Google Sheets Oficial'}".` };
    }
    return { ok: false, message: data.error || `Respuesta inesperada (HTTP ${res.status}).` };
  } catch {
    return {
      ok: false,
      message: 'No se pudo conectar. Verificá que al implementar elegiste "Quién tiene acceso: Cualquier persona".',
    };
  }
}

export async function pullAllFromSheets(): Promise<{ ok: boolean; message: string }> {
  const { webhookUrl } = getConnectorConfig();
  if (!webhookUrl) {
    return { ok: false, message: 'Configurá la URL del conector Apps Script para traer datos desde la nube.' };
  }

  await flushSyncQueue();

  try {
    const sep = webhookUrl.includes('?') ? '&' : '?';
    const res = await fetch(`${webhookUrl}${sep}action=pull_all`, { method: 'GET' });
    const payload = (await res.json()) as {
      ok?: boolean;
      error?: string;
      leads?: Record<string, string>[];
      prospects?: Record<string, string>[];
      campaigns?: Record<string, string>[];
      analytics?: Record<string, string>[];
      configs?: Record<string, string>[];
    };

    if (!res.ok || !payload.ok) {
      return { ok: false, message: payload.error || 'No se pudieron leer las pestañas de Google Sheets.' };
    }

    if (Array.isArray(payload.leads) && payload.leads.length > 0) {
      const remoteLeads: CrmLead[] = payload.leads.map((r, idx) => ({
        id: r.id_consulta || `lead-sheet-${idx + 1}`,
        createdAt: r.fecha_hora || '',
        updatedAt: r.actualizado_el || r.fecha_hora || '',
        status: (r.estado as CrmLeadStatus) || 'Nuevo',
        source: r.origen || 'Formulario Portada',
        channel: normalizeChannel(r.canal_publicidad),
        campaign: r.campana_utm || '',
        business: r.negocio || '',
        contact: r.contacto_whatsapp || '',
        industry: r.rubro || '',
        features: r.modulos_interes ? r.modulos_interes.split(',').map(s => s.trim()).filter(Boolean) : [],
        timeline: r.plazo || '',
        estimate: r.plan_o_estimacion || 'Consultar',
        notes: r.mensaje_cliente || '',
        internalNotes: r.notas_internas || '',
        assignedTo: r.atendido_por || 'Equipo',
      }));
      // Merge local + remote by id (remote wins when synced)
      const localMap = new Map(getLeads().map(l => [l.id, l]));
      for (const rl of remoteLeads) localMap.set(rl.id, rl);
      writeJsonStorage(KEYS.LEADS, Array.from(localMap.values()).reverse());
    }

    if (Array.isArray(payload.prospects) && payload.prospects.length > 0) {
      const currentByNum = new Map(getProspects().map(p => [p.num, p]));
      for (const r of payload.prospects) {
        const num = Number(r.num);
        if (!Number.isFinite(num)) continue;
        const base = currentByNum.get(num);
        const rawPhone = r.telefono || base?.telefono || '';
        let digits = rawPhone.replace(/\D+/g, '');
        if (digits.startsWith('54') && !digits.startsWith('549') && digits.length === 12) {
          digits = `549${digits.slice(2)}`;
        }
        currentByNum.set(num, {
          id: base?.id || `prosp-${num}`,
          num,
          status: (r.estado as ProspectStatus) || base?.status || 'Pendiente',
          rubro: r.rubro || base?.rubro || '',
          nombre: r.nombre || base?.nombre || '',
          direccion: r.direccion || base?.direccion || '',
          telefono: rawPhone,
          whatsappDigits: digits || base?.whatsappDigits || '',
          canal: r.canal || base?.canal || 'WhatsApp',
          presencia: r.presencia_actual || base?.presencia || '',
          friccion: r.friccion_detectada || base?.friccion || '',
          demo: r.demo_recomendada || base?.demo || '',
          mensaje: r.mensaje_personalizado || base?.mensaje || '',
          notas: r.notas_seguimiento ?? base?.notas ?? '',
          ultimoContacto: r.ultimo_contacto ?? base?.ultimoContacto ?? '',
        });
      }
      writeJsonStorage(
        KEYS.PROSPECTS,
        Array.from(currentByNum.values()).sort((a, b) => a.num - b.num),
      );
    }

    if (Array.isArray(payload.campaigns) && payload.campaigns.length > 0) {
      const remoteCamps: AdCampaign[] = payload.campaigns.map((r, idx) => ({
        id: r.id_campana || `camp-${idx + 1}`,
        createdAt: r.fecha_creacion || '',
        name: r.nombre_campana || '',
        source: normalizeChannel(r.fuente_utm),
        medium: r.medio_utm || 'social',
        campaign: r.codigo_campana || '',
        targetIndustry: r.rubro_objetivo || 'Multirrubro',
        url: r.url_publicitaria || PUBLIC_SITE_URL,
        notes: r.notas || '',
      }));
      writeJsonStorage(KEYS.CAMPAIGNS, remoteCamps);
    }

    if (Array.isArray(payload.analytics) && payload.analytics.length > 0) {
      const remoteEvents: AdAnalyticsEvent[] = payload.analytics.map(r => ({
        timestamp: r.fecha_hora || '',
        event: r.evento || 'interaccion',
        source: normalizeChannel(r.fuente_utm),
        medium: r.medio_utm || '',
        campaign: r.campana_utm || '',
        detail: r.detalle || '',
        device: r.dispositivo || '',
        page: r.pagina || '/',
      }));
      writeJsonStorage(KEYS.ANALYTICS, remoteEvents);
    }

    if (Array.isArray(payload.configs)) {
      const flyerRow = payload.configs.find(c => c.clave === 'flyer_config');
      if (flyerRow?.valor_json) {
        try {
          localStorage.setItem('rcw_flyer_config_v2', flyerRow.valor_json);
        } catch {
          /* ignore */
        }
      }
    }

    saveConnectorConfig({ lastSyncAt: formatArTimestamp() });
    return { ok: true, message: 'Base de datos sincronizada correctamente con Google Sheets.' };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'Error al sincronizar con Google Sheets.' };
  }
}

// ======================== CRM LEADS ========================

export function getLeads(): CrmLead[] {
  return readJsonStorage<CrmLead[]>(KEYS.LEADS, []);
}

export function createCrmLead(input: {
  source: string;
  business?: string;
  contact?: string;
  industry?: string;
  features?: string[];
  timeline?: string;
  estimate?: string;
  notes?: string;
  channel?: AdChannel;
  campaign?: string;
  assignedTo?: string;
}): CrmLead {
  const attr = captureAttributionOnLoad();
  const now = formatArTimestamp();
  const lead: CrmLead = {
    id: `lead-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: now,
    updatedAt: now,
    status: 'Nuevo',
    source: input.source,
    channel: input.channel || attr.source,
    campaign: input.campaign ?? attr.campaign,
    business: (input.business || '').trim(),
    contact: (input.contact || '').trim(),
    industry: (input.industry || 'General').trim(),
    features: input.features || [],
    timeline: (input.timeline || '').trim(),
    estimate: (input.estimate || 'Consultar').trim(),
    notes: (input.notes || '').trim(),
    internalNotes: '',
    assignedTo: input.assignedTo || 'Equipo',
  };

  const current = getLeads();
  writeJsonStorage(KEYS.LEADS, [lead, ...current]);
  enqueueOperation('upsert_lead', lead as unknown as Record<string, unknown>);
  return lead;
}

export function updateCrmLead(
  id: string,
  patch: Partial<Pick<CrmLead, 'status' | 'internalNotes' | 'assignedTo' | 'business' | 'contact'>>,
): CrmLead | null {
  const leads = getLeads();
  const idx = leads.findIndex(l => l.id === id);
  if (idx === -1) return null;
  const updated: CrmLead = {
    ...leads[idx],
    ...patch,
    updatedAt: formatArTimestamp(),
  };
  const next = [...leads];
  next[idx] = updated;
  writeJsonStorage(KEYS.LEADS, next);
  enqueueOperation('upsert_lead', updated as unknown as Record<string, unknown>);
  return updated;
}

// ======================== PROSPECTS (20 NEGOCIOS RÍO CUARTO) ========================

export function getProspects(): CommercialProspect[] {
  const stored = readJsonStorage<CommercialProspect[] | null>(KEYS.PROSPECTS, null);
  if (!stored || stored.length === 0) {
    writeJsonStorage(KEYS.PROSPECTS, initialProspects);
    return initialProspects;
  }
  return stored;
}

export function updateProspect(
  num: number,
  patch: Partial<Pick<CommercialProspect, 'status' | 'notas' | 'mensaje' | 'ultimoContacto'>>,
): CommercialProspect | null {
  const all = getProspects();
  const idx = all.findIndex(p => p.num === num);
  if (idx === -1) return null;
  const updated: CommercialProspect = {
    ...all[idx],
    ...patch,
    ultimoContacto: patch.ultimoContacto ?? formatArTimestamp(),
  };
  const next = [...all];
  next[idx] = updated;
  writeJsonStorage(KEYS.PROSPECTS, next);
  enqueueOperation('upsert_prospect', updated as unknown as Record<string, unknown>);
  return updated;
}

// ======================== CAMPAIGNS & QR ========================

export function getCampaigns(): AdCampaign[] {
  const stored = readJsonStorage<AdCampaign[] | null>(KEYS.CAMPAIGNS, null);
  if (!stored || stored.length === 0) {
    writeJsonStorage(KEYS.CAMPAIGNS, DEFAULT_CAMPAIGNS);
    return DEFAULT_CAMPAIGNS;
  }
  return stored;
}

export function createAdCampaign(input: {
  name: string;
  source: AdChannel;
  medium: string;
  campaign: string;
  targetIndustry: string;
  notes?: string;
  baseUrl?: string;
}): AdCampaign {
  const base = (input.baseUrl || PUBLIC_SITE_URL).replace(/\/?$/, '/');
  const slug = input.campaign
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '') || `camp_${Date.now().toString().slice(-4)}`;
  const params = new URLSearchParams({
    utm_source: input.source,
    utm_medium: input.medium.trim() || 'social',
    utm_campaign: slug,
  });
  const camp: AdCampaign = {
    id: `camp-${Date.now().toString(36)}`,
    createdAt: formatArTimestamp(),
    name: input.name.trim(),
    source: input.source,
    medium: input.medium.trim() || 'social',
    campaign: slug,
    targetIndustry: input.targetIndustry.trim() || 'Multirrubro',
    url: `${base}?${params.toString()}`,
    notes: (input.notes || '').trim(),
  };
  const next = [camp, ...getCampaigns()];
  writeJsonStorage(KEYS.CAMPAIGNS, next);
  enqueueOperation('upsert_campaign', camp as unknown as Record<string, unknown>);
  return camp;
}

// ======================== ANALYTICS & CONFIG ========================

export function getAnalyticsEvents(): AdAnalyticsEvent[] {
  return readJsonStorage<AdAnalyticsEvent[]>(KEYS.ANALYTICS, []);
}

export function trackAdEvent(event: string, detail = ''): void {
  if (typeof window === 'undefined') return;
  const attr = captureAttributionOnLoad();
  const isMobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
  const entry: AdAnalyticsEvent = {
    timestamp: formatArTimestamp(),
    event,
    source: attr.source,
    medium: attr.medium,
    campaign: attr.campaign,
    detail,
    device: isMobile ? 'Celular' : 'Computadora',
    page: window.location.hash || '/',
  };
  const current = getAnalyticsEvents();
  writeJsonStorage(KEYS.ANALYTICS, [...current.slice(-499), entry]);
  enqueueOperation('log_event', entry as unknown as Record<string, unknown>);
}

export function trackInitialSessionVisit(): void {
  if (typeof window === 'undefined') return;
  try {
    if (sessionStorage.getItem(KEYS.VISIT_LOGGED)) return;
    sessionStorage.setItem(KEYS.VISIT_LOGGED, '1');
    const attr = captureAttributionOnLoad();
    trackAdEvent('visita_web', attr.campaign ? `Campaña: ${attr.campaign}` : `Canal: ${attr.source}`);
  } catch {
    /* ignore */
  }
}

export function syncFlyerConfigToSheets(data: FlyerData): void {
  enqueueOperation('save_config', {
    key: 'flyer_config',
    value: JSON.stringify(data),
  });
}

export async function forcePushAllToSheets(): Promise<{ ok: boolean; synced: number; error?: string }> {
  // Enqueues current campaigns, modified prospects, leads and flyer config, then flushes
  for (const lead of getLeads()) {
    enqueueOperation('upsert_lead', lead as unknown as Record<string, unknown>);
  }
  for (const camp of getCampaigns()) {
    enqueueOperation('upsert_campaign', camp as unknown as Record<string, unknown>);
  }
  for (const prosp of getProspects().filter(p => p.status !== 'Pendiente' || p.notas)) {
    enqueueOperation('upsert_prospect', prosp as unknown as Record<string, unknown>);
  }
  return flushSyncQueue();
}
