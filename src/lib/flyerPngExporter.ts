import type { FlyerData, FlyerFormat, FlyerTheme } from '../types';

interface Palette {
  bgTop: string;
  bgBottom: string;
  cardBg: string;
  cardBorder: string;
  accent: string;
  accentTextOnFill: string;
  textPrimary: string;
  textSecondary: string;
  badgeBg: string;
  badgeText: string;
}

function getPalette(theme: FlyerTheme): Palette {
  switch (theme) {
    case 'ruby-red':
      return {
        bgTop: '#1F0610',
        bgBottom: '#130309',
        cardBg: '#2A0A17',
        cardBorder: '#9F1239',
        accent: '#E11D48',
        accentTextOnFill: '#FFFFFF',
        textPrimary: '#FFF1F2',
        textSecondary: '#FECDD3',
        badgeBg: '#4C0519',
        badgeText: '#FDA4AF',
      };
    case 'modern-emerald':
      return {
        bgTop: '#052017',
        bgBottom: '#03130D',
        cardBg: '#092E21',
        cardBorder: '#059669',
        accent: '#10B981',
        accentTextOnFill: '#022C22',
        textPrimary: '#ECFDF5',
        textSecondary: '#A7F3D0',
        badgeBg: '#064E3B',
        badgeText: '#6EE7B7',
      };
    case 'clean-corporate':
      return {
        bgTop: '#0F172A',
        bgBottom: '#020617',
        cardBg: '#1E293B',
        cardBorder: '#475569',
        accent: '#F59E0B',
        accentTextOnFill: '#0F172A',
        textPrimary: '#F8FAFC',
        textSecondary: '#CBD5E1',
        badgeBg: '#334155',
        badgeText: '#FCD34D',
      };
    case 'modern-vintage':
    default:
      return {
        bgTop: '#FCF9F8',
        bgBottom: '#F1ECE7',
        cardBg: '#FFFFFF',
        cardBorder: '#D6D0C8',
        accent: '#4A5D4A',
        accentTextOnFill: '#FFFFFF',
        textPrimary: '#1E1B1B',
        textSecondary: '#57534E',
        badgeBg: '#E6ECE6',
        badgeText: '#3B4B3B',
      };
  }
}

function getDimensions(format: FlyerFormat): { width: number; height: number } {
  switch (format) {
    case 'poster-story':
      return { width: 1080, height: 1920 };
    case 'square-post':
      return { width: 1080, height: 1080 };
    case 'business-card':
      return { width: 1200, height: 680 };
    case 'horizontal-banner':
    default:
      return { width: 1600, height: 900 };
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4,
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export function exportFlyerAsPng(
  flyerData: FlyerData,
  theme: FlyerTheme,
  format: FlyerFormat,
  qrSourceCanvas?: HTMLCanvasElement | null,
): void {
  const { width, height } = getDimensions(format);
  const palette = getPalette(theme);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, palette.bgTop);
  grad.addColorStop(1, palette.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Outer frame
  const pad = format === 'business-card' ? 36 : 56;
  drawRoundedRect(ctx, pad, pad, width - pad * 2, height - pad * 2, 32);
  ctx.strokeStyle = palette.cardBorder;
  ctx.lineWidth = 3;
  ctx.stroke();

  const innerX = pad + 44;
  const innerW = width - (pad + 44) * 2;
  let y = pad + 48;

  // Brand top pill
  ctx.font = 'bold 22px Montserrat, Arial, sans-serif';
  const badgeLabel = (flyerData.promoBadge || 'DISEÑO DIGITAL A MEDIDA').slice(0, 58);
  const badgeW = Math.min(innerW, ctx.measureText(badgeLabel).width + 44);
  drawRoundedRect(ctx, innerX, y, badgeW, 44, 22);
  ctx.fillStyle = palette.badgeBg;
  ctx.fill();
  ctx.fillStyle = palette.badgeText;
  ctx.fillText(badgeLabel, innerX + 22, y + 30);
  y += 72;

  // Agency Title & Role
  ctx.fillStyle = palette.textPrimary;
  ctx.font = `bold ${format === 'poster-story' ? 56 : 44}px "Playfair Display", Georgia, serif`;
  ctx.fillText(flyerData.developerName || 'Río Cuarto Web', innerX, y + 38);
  y += 54;

  ctx.fillStyle = palette.accent;
  ctx.font = 'bold 21px Montserrat, Arial, sans-serif';
  const roleLines = wrapLines(ctx, flyerData.role || 'Anahí Gilardi & Enzo Girardi', innerW, 2);
  for (const rl of roleLines) {
    ctx.fillText(rl, innerX, y + 18);
    y += 28;
  }
  y += 18;

  // Main Hook Banner
  const hookFontSize = format === 'poster-story' ? 46 : format === 'business-card' ? 32 : 40;
  ctx.font = `bold ${hookFontSize}px "Playfair Display", Georgia, serif`;
  const maxTextWidth = format === 'horizontal-banner' || format === 'business-card' ? innerW - 290 : innerW - 56;
  const hookLines = wrapLines(ctx, flyerData.hookTitle || 'El sistema que tu negocio necesita', maxTextWidth, 3);
  const hookBoxH = hookLines.length * (hookFontSize + 12) + 40;

  drawRoundedRect(ctx, innerX, y, maxTextWidth + 48, hookBoxH, 20);
  ctx.fillStyle = palette.accent;
  ctx.fill();

  ctx.fillStyle = palette.accentTextOnFill;
  let hy = y + hookFontSize + 12;
  for (const hl of hookLines) {
    ctx.fillText(hl, innerX + 24, hy);
    hy += hookFontSize + 12;
  }
  y += hookBoxH + 26;

  if (format !== 'business-card') {
    // Slogan
    ctx.fillStyle = palette.textSecondary;
    ctx.font = '24px Montserrat, Arial, sans-serif';
    const sloganLines = wrapLines(ctx, flyerData.slogan || '', maxTextWidth + 40, 2);
    for (const sl of sloganLines) {
      ctx.fillText(sl, innerX, y + 22);
      y += 32;
    }
    y += 20;

    // Services cards
    const maxServices = format === 'poster-story' ? 7 : format === 'square-post' ? 4 : 4;
    const services = (flyerData.mainServices || []).slice(0, maxServices);
    const cols = format === 'poster-story' ? 1 : 2;
    const cardGap = 16;
    const serviceAreaW = format === 'horizontal-banner' ? innerW - 280 : innerW;
    const colW = cols === 1 ? serviceAreaW : (serviceAreaW - cardGap) / 2;
    const cardH = format === 'poster-story' ? 76 : 68;

    services.forEach((srv, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const cx = innerX + col * (colW + cardGap);
      const cy = y + row * (cardH + 14);

      drawRoundedRect(ctx, cx, cy, colW, cardH, 14);
      ctx.fillStyle = palette.cardBg;
      ctx.fill();
      ctx.strokeStyle = palette.cardBorder;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = palette.accent;
      ctx.font = 'bold 24px Montserrat, Arial, sans-serif';
      ctx.fillText('✓', cx + 18, cy + cardH / 2 + 8);

      ctx.fillStyle = palette.textPrimary;
      ctx.font = 'bold 20px Montserrat, Arial, sans-serif';
      const srvLines = wrapLines(ctx, srv, colW - 58, 2);
      if (srvLines.length === 1) {
        ctx.fillText(srvLines[0], cx + 48, cy + cardH / 2 + 7);
      } else {
        ctx.font = 'bold 18px Montserrat, Arial, sans-serif';
        ctx.fillText(srvLines[0], cx + 48, cy + 28);
        ctx.fillText(srvLines[1], cx + 48, cy + 52);
      }
    });

    const totalRows = Math.ceil(services.length / cols);
    y += totalRows * (cardH + 14) + 22;

    if (format === 'poster-story') {
      // Key benefits block in Story 9:16
      const benefits = (flyerData.keyBenefits || []).slice(0, 3);
      drawRoundedRect(ctx, innerX, y, innerW, benefits.length * 42 + 34, 18);
      ctx.fillStyle = palette.badgeBg;
      ctx.fill();
      let by = y + 36;
      ctx.fillStyle = palette.badgeText;
      ctx.font = 'bold 21px Montserrat, Arial, sans-serif';
      for (const b of benefits) {
        const bl = wrapLines(ctx, `★ ${b}`, innerW - 40, 1)[0] || '';
        ctx.fillText(bl, innerX + 20, by);
        by += 40;
      }
    }
  }

  // Footer contact strip + QR
  const qrSize = format === 'poster-story' ? 210 : format === 'business-card' ? 185 : 195;
  const qrBoxSize = qrSize + 24;
  const qrX = width - pad - 44 - qrBoxSize;
  const qrY =
    format === 'horizontal-banner' || format === 'business-card'
      ? pad + 56
      : height - pad - 48 - qrBoxSize;

  if (qrSourceCanvas) {
    drawRoundedRect(ctx, qrX, qrY, qrBoxSize, qrBoxSize, 18);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = palette.cardBorder;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.drawImage(qrSourceCanvas, qrX + 12, qrY + 12, qrSize, qrSize);
  }

  const footerY = height - pad - 130;
  const footerMaxW =
    format === 'horizontal-banner' || format === 'business-card'
      ? innerW
      : innerW - qrBoxSize - 24;

  ctx.fillStyle = palette.accent;
  ctx.font = 'bold 22px Montserrat, Arial, sans-serif';
  const ctaLine = wrapLines(
    ctx,
    flyerData.callToAction || 'PRESUPUESTO Y DEMO SIN CARGO POR WHATSAPP',
    footerMaxW,
    1,
  )[0];
  if (ctaLine) ctx.fillText(ctaLine, innerX, footerY);

  ctx.fillStyle = palette.textPrimary;
  ctx.font = 'bold 25px Montserrat, Arial, sans-serif';
  ctx.fillText(
    flyerData.phoneFormatted || 'Anahí: +54 358 486-0640 | Enzo: +54 358 430-2024',
    innerX,
    footerY + 40,
  );

  ctx.fillStyle = palette.textSecondary;
  ctx.font = '20px Montserrat, Arial, sans-serif';
  ctx.fillText(
    `${flyerData.location || 'Río Cuarto, Córdoba'} • riocuarto-web-chi.vercel.app`,
    innerX,
    footerY + 76,
  );

  // Trigger download
  const link = document.createElement('a');
  link.download = `flayer-riocuarto-web-${format}-${theme}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

export function exportCampaignQrPng(
  qrCanvas: HTMLCanvasElement,
  campaignName: string,
  targetIndustry: string,
): void {
  const width = 1000;
  const height = 1220;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#FCF9F8';
  ctx.fillRect(0, 0, width, height);

  drawRoundedRect(ctx, 40, 40, width - 80, height - 80, 36);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#4A5D4A';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Top sage header
  drawRoundedRect(ctx, 80, 80, width - 160, 130, 22);
  ctx.fillStyle = '#4A5D4A';
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px "Playfair Display", Georgia, serif';
  ctx.fillText('Río Cuarto Web', width / 2, 138);
  ctx.font = 'bold 20px Montserrat, Arial, sans-serif';
  ctx.fillText('DISEÑO DIGITAL & SOFTWARE A MEDIDA', width / 2, 178);

  // QR Image
  const qrSize = 620;
  const qrX = (width - qrSize) / 2;
  const qrY = 260;
  ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);

  // Bottom labels
  ctx.fillStyle = '#1E1B1B';
  ctx.font = 'bold 34px "Playfair Display", Georgia, serif';
  ctx.fillText('Escaneá y pedí tu Demo sin cargo', width / 2, 955);

  ctx.fillStyle = '#4A5D4A';
  ctx.font = 'bold 24px Montserrat, Arial, sans-serif';
  ctx.fillText(`${campaignName} • ${targetIndustry}`, width / 2, 1005);

  ctx.fillStyle = '#57534E';
  ctx.font = '21px Montserrat, Arial, sans-serif';
  ctx.fillText('Anahí: +54 358 486-0640  |  Enzo: +54 358 430-2024', width / 2, 1065);
  ctx.fillText('Cero comisiones • Facturación ARCA • Soporte directo', width / 2, 1105);

  const slug = campaignName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const link = document.createElement('a');
  link.download = `qr-riocuarto-web-${slug}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
