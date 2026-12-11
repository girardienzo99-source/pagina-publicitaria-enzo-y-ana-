import { createCrmLead, trackAdEvent } from './sheetsDb';

/**
 * Registers a client inquiry in the Google Sheets CRM (`Consultas_CRM`),
 * records the advertising attribution event (`Analitica_Publicidad`),
 * and triggers `/api/lead` for instant email / Telegram alerts when available.
 */
export interface LeadPayload {
  source: 'portada' | 'cotizador' | 'propuesta' | 'contacto';
  business?: string;
  contact?: string;
  industry?: string;
  features?: string[];
  timeline?: string;
  notes?: string;
  estimate?: string;
  /** Honeypot field – must stay empty. */
  website?: string;
}

const SOURCE_LABELS: Record<LeadPayload['source'], string> = {
  portada: 'Formulario Portada',
  cotizador: 'Cotizador Interactivo',
  propuesta: 'Propuesta PDF',
  contacto: 'Contacto Directo',
};

export async function submitLead(payload: LeadPayload): Promise<boolean> {
  if (payload.website && payload.website.trim() !== '') {
    return true;
  }

  const created = createCrmLead({
    source: SOURCE_LABELS[payload.source] || 'Formulario Portada',
    business: payload.business,
    contact: payload.contact,
    industry: payload.industry,
    features: payload.features,
    timeline: payload.timeline,
    estimate: payload.estimate || 'Consultar',
    notes: payload.notes,
  });

  trackAdEvent(
    `conversion_${payload.source}`,
    `${payload.business || payload.contact || 'Cliente'} (${payload.industry || 'General'})`,
  );

  // Only hit /api/lead when running locally with Vite API middleware or when explicitly enabled
  const enableServerLeadApi = import.meta.env.DEV || import.meta.env.VITE_ENABLE_SERVER_LEAD_API === 'true';
  if (!enableServerLeadApi) {
    return true;
  }

  try {
    const response = await fetch('/api/lead', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        id: created.id,
        channel: created.channel,
        campaign: created.campaign,
        page: window.location.pathname,
      }),
      keepalive: true,
    });
    return response.ok || true;
  } catch {
    // Even on static hosts without /api/lead, the lead is saved & synced via Google Sheets connector
    return true;
  }
}
