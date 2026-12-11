import React, { useEffect, useState } from 'react';
import {
  Database,
  ExternalLink,
  Copy,
  Check,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  UploadCloud,
  DownloadCloud,
  Loader2,
} from 'lucide-react';
import {
  forcePushAllToSheets,
  getConnectorConfig,
  getPendingQueueCount,
  OFFICIAL_APPS_SCRIPT_CODE,
  OFFICIAL_SPREADSHEET_ID,
  OFFICIAL_SPREADSHEET_URL,
  pullAllFromSheets,
  saveConnectorConfig,
  testSheetsConnection,
} from '../../lib/sheetsDb';

export const AdminSheetsConnectorTab: React.FC = () => {
  const [config, setConfig] = useState(() => getConnectorConfig());
  const [webhookInput, setWebhookInput] = useState(() => getConnectorConfig().webhookUrl);
  const [pendingCount, setPendingCount] = useState(() => getPendingQueueCount());
  const [copiedCode, setCopiedCode] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    const refresh = () => {
      setConfig(getConnectorConfig());
      setPendingCount(getPendingQueueCount());
    };
    window.addEventListener('rcw-db-updated', refresh);
    return () => window.removeEventListener('rcw-db-updated', refresh);
  }, []);

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(OFFICIAL_APPS_SCRIPT_CODE);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2500);
    } catch {
      /* ignore */
    }
  };

  const handleSaveAndTest = async () => {
    const trimmed = webhookInput.trim();
    saveConnectorConfig({ webhookUrl: trimmed });
    setConfig(getConnectorConfig());
    setIsBusy(true);
    const res = await testSheetsConnection(trimmed);
    setStatusMsg({ ok: res.ok, text: res.message });
    if (res.ok) {
      await forcePushAllToSheets();
      setPendingCount(getPendingQueueCount());
    }
    setIsBusy(false);
  };

  const handlePull = async () => {
    setIsBusy(true);
    const res = await pullAllFromSheets();
    setStatusMsg({ ok: res.ok, text: res.message });
    setPendingCount(getPendingQueueCount());
    setIsBusy(false);
  };

  const handlePush = async () => {
    setIsBusy(true);
    const res = await forcePushAllToSheets();
    setStatusMsg({
      ok: res.ok,
      text: res.ok
        ? `Sincronización completada (${res.synced} registros enviados a Google Sheets).`
        : res.error || 'No se pudo enviar a Google Sheets.',
    });
    setPendingCount(getPendingQueueCount());
    setIsBusy(false);
  };

  return (
    <div className="space-y-6">
      {/* Official Spreadsheet Banner */}
      <div className="bg-white border-2 border-[#4a5d4a] rounded-3xl p-6 sm:p-8 shadow-xl space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#4a5d4a]/10 text-[#4a5d4a] text-[10px] font-bold uppercase tracking-wider">
              <Database className="w-3.5 h-3.5" />
              Base de Datos Oficial en Google Drive
            </span>
            <h2 className="font-editorial text-2xl sm:text-3xl font-bold text-[#1e1b1b]">
              Río Cuarto Web — Base de Datos CRM &amp; Publicidad
            </h2>
            <p className="text-xs text-stone-600 font-mono">
              ID Planilla: {OFFICIAL_SPREADSHEET_ID}
            </p>
          </div>

          <a
            href={config.spreadsheetUrl || OFFICIAL_SPREADSHEET_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-sm bg-[#4a5d4a] hover:bg-[#3b4b3b] text-white font-bold text-xs uppercase tracking-wider shadow-lg transition shrink-0"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Abrir Planilla en Google Sheets</span>
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
          <div className="bg-[#fcf9f8] border border-stone-200 rounded-xl p-3.5">
            <span className="text-stone-500 font-bold uppercase text-[10px] block">6 Pestañas Configuradas</span>
            <strong className="text-[#1e1b1b] block mt-0.5">
              Resumen_Publicidad · Consultas_CRM · Prospeccion_RioCuarto · Campanas_QR · Analitica · Config
            </strong>
          </div>
          <div className="bg-[#fcf9f8] border border-stone-200 rounded-xl p-3.5">
            <span className="text-stone-500 font-bold uppercase text-[10px] block">Estado Conector Web</span>
            <strong className={`block mt-0.5 ${config.webhookUrl ? 'text-emerald-700' : 'text-amber-700'}`}>
              {config.webhookUrl ? '✓ Conector Apps Script Activo' : 'Modo Local Offline-First (falta pegar URL /exec)'}
            </strong>
          </div>
          <div className="bg-[#fcf9f8] border border-stone-200 rounded-xl p-3.5">
            <span className="text-stone-500 font-bold uppercase text-[10px] block">Cola de Sincronización</span>
            <strong className="text-[#1e1b1b] block mt-0.5">
              {pendingCount === 0
                ? 'Todo al día (0 pendientes)'
                : `${pendingCount} cambio(s) guardados listos para sincronizar`}
            </strong>
            {config.lastSyncAt && (
              <span className="text-[10px] text-stone-500">Última sincr.: {config.lastSyncAt}</span>
            )}
          </div>
        </div>
      </div>

      {/* 3-Step Guided Connector */}
      <div className="bg-white border border-stone-300 rounded-3xl p-6 sm:p-8 shadow-md space-y-6">
        <div className="border-b border-stone-200 pb-4">
          <h3 className="font-editorial text-xl font-bold text-[#1e1b1b]">
             Sincronización Bidireccional 24/7 (Asistente en 3 pasos)
          </h3>
          <p className="text-xs text-stone-600 mt-1">
            Igual que en el sistema de fichaje de El Patrón, este conector gratuito de Google Apps Script vincula la web directo con tu planilla oficial sin costos mensuales ni servidores externos.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-[#fcf9f8] border border-stone-200 rounded-2xl p-4 space-y-2.5">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#4a5d4a] text-white font-bold text-[10px]">
              PASO 1
            </span>
            <h4 className="font-bold text-sm text-[#1e1b1b]">Copiá el script preconfigurado</h4>
            <p className="text-stone-600 leading-relaxed">
              Ya incluye el ID exacto de tu planilla oficial y las 6 pestañas listas.
            </p>
            <button
              type="button"
              onClick={() => void handleCopyScript()}
              className="w-full py-2.5 px-3 rounded-sm bg-white border border-[#4a5d4a] text-[#4a5d4a] hover:bg-[#4a5d4a] hover:text-white font-bold uppercase tracking-wider transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {copiedCode ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Código Code.gs Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar Código Code.gs</span>
                </>
              )}
            </button>
          </div>

          <div className="bg-[#fcf9f8] border border-stone-200 rounded-2xl p-4 space-y-2.5">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#4a5d4a] text-white font-bold text-[10px]">
              PASO 2
            </span>
            <h4 className="font-bold text-sm text-[#1e1b1b]">Pegalo en Apps Script</h4>
            <p className="text-stone-600 leading-relaxed">
              En tu Google Sheet abrí <strong>Extensiones → Apps Script</strong>, pegá el código, tocá{' '}
              <strong>Implementar → Nueva implementación → Aplicación web</strong> y en acceso elegí{' '}
              <strong>Cualquier persona</strong>.
            </p>
          </div>

          <div className="bg-[#fcf9f8] border border-stone-200 rounded-2xl p-4 space-y-2.5">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#4a5d4a] text-white font-bold text-[10px]">
              PASO 3
            </span>
            <h4 className="font-bold text-sm text-[#1e1b1b]">Pegá la URL /exec abajo</h4>
            <p className="text-stone-600 leading-relaxed">
              Copiá la URL que te entrega Google (<code className="font-mono text-[10px] bg-white px-1 py-0.5 rounded border border-stone-200">https://script.google.com/macros/s/.../exec</code>), pegala abajo y presioná{' '}
              <strong>Guardar y Probar</strong>.
            </p>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <label htmlFor="sheets-webhook-url" className="block text-xs font-bold uppercase tracking-wider text-[#1e1b1b]">
            URL de la Aplicación Web de Google Apps Script (/exec)
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              id="sheets-webhook-url"
              type="url"
              value={webhookInput}
              onChange={e => setWebhookInput(e.target.value)}
              placeholder="https://script.google.com/macros/s/AKfycb.../exec"
              className="flex-1 bg-[#fcf9f8] border border-stone-300 rounded-sm px-3.5 py-3 text-xs font-mono focus:outline-none focus:border-[#4a5d4a]"
            />
            <button
              type="button"
              disabled={isBusy}
              onClick={() => void handleSaveAndTest()}
              className="px-6 py-3 bg-[#4a5d4a] hover:bg-[#3b4b3b] disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wider rounded-sm shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              {isBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              <span>Guardar y Probar Conexión</span>
            </button>
          </div>

          {statusMsg && (
            <div
              className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
                statusMsg.ok
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-amber-50 border-amber-300 text-amber-900'
              }`}
            >
              {statusMsg.ok ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
              )}
              <span>{statusMsg.text}</span>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              disabled={isBusy || !config.webhookUrl}
              onClick={() => void handlePush()}
              className="px-4 py-2.5 rounded-sm bg-white hover:bg-stone-50 disabled:opacity-50 text-[#1e1b1b] border border-stone-300 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
            >
              <UploadCloud className="w-4 h-4 text-[#4a5d4a]" />
              <span>Enviar Todo a Google Sheets</span>
            </button>

            <button
              type="button"
              disabled={isBusy || !config.webhookUrl}
              onClick={() => void handlePull()}
              className="px-4 py-2.5 rounded-sm bg-white hover:bg-stone-50 disabled:opacity-50 text-[#1e1b1b] border border-stone-300 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
            >
              <DownloadCloud className="w-4 h-4 text-[#4a5d4a]" />
              <span>Traer Datos desde Google Sheets</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
