/**
 * ============================================================================
 * RÍO CUARTO WEB — Conector Oficial Base de Datos CRM & Publicidad (v2.0)
 * Planilla Oficial Vinculada: 1cPvJEj5ZoZ9GpOIzJkU8ErUKV8z3tHCDHi9u9Y2-5ZQ
 * Anahí Gilardi & Enzo Girardi • Zona horaria: America/Argentina/Cordoba
 * ============================================================================
 * Instrucciones rápidas (solo 1 vez):
 *   1. Abrí tu planilla oficial en Google Sheets -> Extensiones -> Apps Script.
 *   2. Pegá este código reemplazando todo y guardá (Ctrl+S).
 *   3. Arriba a la derecha tocá "Implementar" -> "Nueva implementación"
 *      -> Tipo: "Aplicación web" -> Ejecutar como: "Yo"
 *      -> Quién tiene acceso: "Cualquier persona" -> Implementar.
 *   4. Copiá la URL que termina en /exec y pegala en el Panel Interno de la web
 *      (pestaña "Base de Datos Sheets"). ¡Listo! Queda sincronizado 24/7.
 */

const OFFICIAL_SPREADSHEET_ID = '1cPvJEj5ZoZ9GpOIzJkU8ErUKV8z3tHCDHi9u9Y2-5ZQ';
const HEADER_BG = '#4A5D4A';
const HEADER_FG = '#FCF9F8';

const TAB_RESUMEN = 'Resumen_Publicidad';
const TAB_CRM = 'Consultas_CRM';
const TAB_PROSPECCION = 'Prospeccion_RioCuarto';
const TAB_CAMPANAS = 'Campanas_QR';
const TAB_ANALITICA = 'Analitica_Publicidad';
const TAB_CONFIG = 'Configuracion_Web';

const CRM_HEADERS = [
  'fecha_hora', 'estado', 'origen', 'canal_publicidad', 'campana_utm',
  'negocio', 'contacto_whatsapp', 'rubro', 'modulos_interes', 'plazo',
  'plan_o_estimacion', 'mensaje_cliente', 'notas_internas', 'atendido_por',
  'id_consulta', 'actualizado_el'
];

const PROSPECCION_HEADERS = [
  'num', 'estado', 'rubro', 'nombre', 'direccion', 'telefono',
  'canal', 'presencia_actual', 'friccion_detectada', 'demo_recomendada',
  'mensaje_personalizado', 'notas_seguimiento', 'ultimo_contacto'
];

const CAMPANAS_HEADERS = [
  'fecha_creacion', 'nombre_campana', 'fuente_utm', 'medio_utm',
  'codigo_campana', 'rubro_objetivo', 'url_publicitaria', 'notas', 'id_campana'
];

const ANALITICA_HEADERS = [
  'fecha_hora', 'evento', 'fuente_utm', 'medio_utm',
  'campana_utm', 'detalle', 'dispositivo', 'pagina'
];

const CONFIG_HEADERS = ['clave', 'valor_json', 'actualizado_el'];

function getSpreadsheet_() {
  try {
    const active = SpreadsheetApp.getActiveSpreadsheet();
    if (active) return active;
  } catch (err) {
    // Fallback to openById when deployed standalone
  }
  return SpreadsheetApp.openById(OFFICIAL_SPREADSHEET_ID);
}

function nowAr_() {
  return Utilities.formatDate(new Date(), 'America/Argentina/Cordoba', 'dd/MM/yyyy HH:mm:ss');
}

function ensureSheet_(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0 && headers && headers.length > 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length)
      .setBackground(HEADER_BG)
      .setFontColor(HEADER_FG)
      .setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function jsonResponse_(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function readSheetObjects_(sheet, headers) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];
  const values = sheet.getRange(2, 1, lastRow - 1, headers.length).getDisplayValues();
  return values
    .filter(function(row) { return row.some(function(cell) { return String(cell).trim() !== ''; }); })
    .map(function(row) {
      const obj = {};
      for (var i = 0; i < headers.length; i++) {
        obj[headers[i]] = row[i] !== undefined ? String(row[i]) : '';
      }
      return obj;
    });
}

function upsertRowByKey_(sheet, headers, keyIndexZeroBased, rowValues) {
  const keyVal = String(rowValues[keyIndexZeroBased] || '').trim();
  const lastRow = sheet.getLastRow();
  if (keyVal && lastRow > 1) {
    const keyCol = sheet.getRange(2, keyIndexZeroBased + 1, lastRow - 1, 1).getDisplayValues();
    for (var i = 0; i < keyCol.length; i++) {
      if (String(keyCol[i][0]).trim() === keyVal) {
        sheet.getRange(i + 2, 1, 1, headers.length).setValues([rowValues]);
        return { updated: true, row: i + 2 };
      }
    }
  }
  sheet.appendRow(rowValues);
  return { updated: false, row: sheet.getLastRow() };
}

function handleOperation_(ss, op) {
  const type = String(op.action || '');
  const now = nowAr_();

  if (type === 'upsert_lead') {
    const sheet = ensureSheet_(ss, TAB_CRM, CRM_HEADERS);
    const d = op.data || {};
    const row = [
      d.createdAt || now,
      d.status || 'Nuevo',
      d.source || 'Formulario Portada',
      d.channel || 'directo',
      d.campaign || '',
      d.business || '',
      d.contact || '',
      d.industry || '',
      Array.isArray(d.features) ? d.features.join(', ') : (d.features || ''),
      d.timeline || '',
      d.estimate || 'Consultar',
      d.notes || '',
      d.internalNotes || '',
      d.assignedTo || 'Equipo',
      d.id || ('lead-' + new Date().getTime()),
      now
    ];
    return upsertRowByKey_(sheet, CRM_HEADERS, 14, row);
  }

  if (type === 'upsert_prospect') {
    const sheet = ensureSheet_(ss, TAB_PROSPECCION, PROSPECCION_HEADERS);
    const d = op.data || {};
    const row = [
      String(d.num || ''),
      d.status || 'Pendiente',
      d.rubro || '',
      d.nombre || '',
      d.direccion || '',
      d.telefono || '',
      d.canal || '',
      d.presencia || '',
      d.friccion || '',
      d.demo || '',
      d.mensaje || '',
      d.notas || '',
      d.ultimoContacto || now
    ];
    return upsertRowByKey_(sheet, PROSPECCION_HEADERS, 0, row);
  }

  if (type === 'upsert_campaign') {
    const sheet = ensureSheet_(ss, TAB_CAMPANAS, CAMPANAS_HEADERS);
    const d = op.data || {};
    const row = [
      d.createdAt || now,
      d.name || '',
      d.source || 'instagram',
      d.medium || 'social',
      d.campaign || '',
      d.targetIndustry || 'Multirrubro',
      d.url || '',
      d.notes || '',
      d.id || ('camp-' + new Date().getTime())
    ];
    return upsertRowByKey_(sheet, CAMPANAS_HEADERS, 8, row);
  }

  if (type === 'log_event') {
    const sheet = ensureSheet_(ss, TAB_ANALITICA, ANALITICA_HEADERS);
    const d = op.data || {};
    sheet.appendRow([
      d.timestamp || now,
      d.event || 'interaccion',
      d.source || 'directo',
      d.medium || '',
      d.campaign || '',
      d.detail || '',
      d.device || '',
      d.page || '/'
    ]);
    return { appended: true };
  }

  if (type === 'save_config') {
    const sheet = ensureSheet_(ss, TAB_CONFIG, CONFIG_HEADERS);
    const d = op.data || {};
    const key = String(d.key || 'flyer_config');
    const val = typeof d.value === 'string' ? d.value : JSON.stringify(d.value || {});
    return upsertRowByKey_(sheet, CONFIG_HEADERS, 0, [key, val, now]);
  }

  return { skipped: true, action: type };
}

function doGet(e) {
  try {
    const ss = getSpreadsheet_();
    const action = (e && e.parameter && e.parameter.action) ? String(e.parameter.action) : 'ping';

    if (action === 'ping') {
      return jsonResponse_({
        ok: true,
        spreadsheetId: ss.getId(),
        title: ss.getName(),
        timestamp: nowAr_()
      });
    }

    if (action === 'pull_all') {
      const crmSheet = ensureSheet_(ss, TAB_CRM, CRM_HEADERS);
      const prospSheet = ensureSheet_(ss, TAB_PROSPECCION, PROSPECCION_HEADERS);
      const campSheet = ensureSheet_(ss, TAB_CAMPANAS, CAMPANAS_HEADERS);
      const anaSheet = ensureSheet_(ss, TAB_ANALITICA, ANALITICA_HEADERS);
      const cfgSheet = ensureSheet_(ss, TAB_CONFIG, CONFIG_HEADERS);

      const analyticsAll = readSheetObjects_(anaSheet, ANALITICA_HEADERS);
      const analyticsRecent = analyticsAll.slice(Math.max(0, analyticsAll.length - 400));

      return jsonResponse_({
        ok: true,
        timestamp: nowAr_(),
        leads: readSheetObjects_(crmSheet, CRM_HEADERS),
        prospects: readSheetObjects_(prospSheet, PROSPECCION_HEADERS),
        campaigns: readSheetObjects_(campSheet, CAMPANAS_HEADERS),
        analytics: analyticsRecent,
        configs: readSheetObjects_(cfgSheet, CONFIG_HEADERS)
      });
    }

    return jsonResponse_({ ok: false, error: 'Acción GET no reconocida: ' + action });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const body = JSON.parse(raw);
    const ss = getSpreadsheet_();

    if (body.action === 'batch_sync' && Array.isArray(body.operations)) {
      const results = [];
      for (var i = 0; i < body.operations.length; i++) {
        results.push(handleOperation_(ss, body.operations[i]));
      }
      return jsonResponse_({ ok: true, count: results.length, timestamp: nowAr_() });
    }

    const res = handleOperation_(ss, body);
    return jsonResponse_({ ok: true, result: res, timestamp: nowAr_() });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
