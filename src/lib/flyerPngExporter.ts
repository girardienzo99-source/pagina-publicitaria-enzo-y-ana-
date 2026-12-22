import type { FlyerData, FlyerFormat, FlyerTheme } from '../types';
import brandLogoSrc from '../assets/logo_brand.webp';
import sistemaLaptopSrc from '../assets/sistema_gastronomico_laptop.webp';
import posGastronomicoSrc from '../assets/pos_gastronomico.webp';
import ciberdelitosSrc from '../assets/ciberdelitos_asesoria.webp';

interface Palette {
  bgTop: string;
  bgBottom: string;
  cardBg: string;
  cardBorder: string;
  rule: string;
  accent: string;
  accentTextOnFill: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  badgeBg: string;
  badgeText: string;
}

function getPalette(theme: FlyerTheme): Palette {
  switch (theme) {
    case 'ruby-red':
      return {
        bgTop: '#1B0910',
        bgBottom: '#100409',
        cardBg: '#250D17',
        cardBorder: '#7F1D3A',
        rule: 'rgba(190, 24, 93, 0.35)',
        accent: '#E11D48',
        accentTextOnFill: '#FFFFFF',
        textPrimary: '#FAF5F6',
        textSecondary: '#E7D4D9',
        textMuted: '#BFA3AB',
        badgeBg: '#3D0D1E',
        badgeText: '#FDA4AF',
      };
    case 'modern-emerald':
      return {
        bgTop: '#071F18',
        bgBottom: '#03100C',
        cardBg: '#0B2A20',
        cardBorder: '#059669',
        rule: 'rgba(16, 185, 129, 0.3)',
        accent: '#10B981',
        accentTextOnFill: '#022C22',
        textPrimary: '#F2FBF7',
        textSecondary: '#C6E8DA',
        textMuted: '#8ABBA7',
        badgeBg: '#064E3B',
        badgeText: '#6EE7B7',
      };
    case 'clean-corporate':
      return {
        bgTop: '#0F172A',
        bgBottom: '#060A14',
        cardBg: '#162033',
        cardBorder: '#475569',
        rule: 'rgba(148, 163, 184, 0.28)',
        accent: '#F59E0B',
        accentTextOnFill: '#0F172A',
        textPrimary: '#F8FAFC',
        textSecondary: '#CBD5E1',
        textMuted: '#94A3B8',
        badgeBg: '#1E293B',
        badgeText: '#FCD34D',
      };
    case 'modern-vintage':
    default:
      return {
        bgTop: '#FCF9F8',
        bgBottom: '#F2ECE6',
        cardBg: '#FFFFFF',
        cardBorder: '#D6D0C8',
        rule: '#D6D0C8',
        accent: '#4A5D4A',
        accentTextOnFill: '#FFFFFF',
        textPrimary: '#1E1B1B',
        textSecondary: '#44403C',
        textMuted: '#78716C',
        badgeBg: '#E6ECE6',
        badgeText: '#354535',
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
      return { width: 1600, height: 1040 };
  }
}

function isSquareSafeWidth(format: FlyerFormat, innerW: number): number {
  return format === 'square-post' || format === 'business-card' ? 300 : Math.min(480, innerW * 0.36);
}

function cleanLabel(val?: string): string {
  return (val || '')
    .replace(/[🔥🚀⚡👨‍💻]+/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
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

function drawCoverImageRounded(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, r);
  ctx.clip();

  const imgRatio = img.width / img.height;
  const boxRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;

  if (imgRatio > boxRatio) {
    sw = img.height * boxRatio;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / boxRatio;
    sy = (img.height - sh) / 2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  ctx.restore();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4,
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (lines.length === maxLines - 1) {
        // Last allowed line: fit as much as possible cleanly with ellipsis
        let fitted = current;
        while (fitted && ctx.measureText(`${fitted}…`).width > maxWidth) {
          fitted = fitted.split(' ').slice(0, -1).join(' ');
        }
        lines.push(fitted ? `${fitted}…` : `${word.slice(0, 18)}…`);
        return lines;
      }
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export async function exportFlyerAsPng(
  flyerData: FlyerData,
  theme: FlyerTheme,
  format: FlyerFormat,
  qrSourceCanvas?: HTMLCanvasElement | null,
): Promise<void> {
  const { width, height } = getDimensions(format);
  const palette = getPalette(theme);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const [logoImg, laptopImg, posImg, cyberImg] = await Promise.all([
    loadImage(brandLogoSrc),
    loadImage(sistemaLaptopSrc),
    loadImage(posGastronomicoSrc),
    loadImage(ciberdelitosSrc),
  ]);

  // Background
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, palette.bgTop);
  grad.addColorStop(1, palette.bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural outer frame
  const pad = format === 'business-card' ? 36 : 48;
  drawRoundedRect(ctx, pad, pad, width - pad * 2, height - pad * 2, 28);
  ctx.strokeStyle = palette.cardBorder;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  const innerX = pad + 44;
  const innerW = width - (pad + 44) * 2;
  let y = pad + 42;

  // 1. Masthead with real logo
  const logoSize = format === 'business-card' ? 66 : 78;
  if (logoImg) {
    drawCoverImageRounded(ctx, logoImg, innerX, y, logoSize, logoSize, 16);
    drawRoundedRect(ctx, innerX, y, logoSize, logoSize, 16);
    ctx.strokeStyle = palette.cardBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  const titleX = logoImg ? innerX + logoSize + 20 : innerX;
  ctx.fillStyle = palette.textPrimary;
  ctx.font = `bold ${format === 'poster-story' ? 46 : 40}px "Playfair Display", Georgia, serif`;
  ctx.fillText(cleanLabel(flyerData.developerName) || 'Río Cuarto Web', titleX, y + 40);

  ctx.fillStyle = palette.accent;
  ctx.font = 'bold 18px Montserrat, Arial, sans-serif';
  ctx.fillText('ANAHÍ GILARDI & ENZO GIRARDI • SOFTWARE, CIBERSEGURIDAD & ASESORÍA', titleX, y + 68);

  if (format !== 'poster-story') {
    ctx.font = 'bold 14px Montserrat, Arial, sans-serif';
    const rawBadge = cleanLabel(flyerData.promoBadge) || 'ESTUDIO TECNOLÓGICO';
    const badgeTxt = wrapLines(ctx, rawBadge, isSquareSafeWidth(format, innerW), 1)[0] || 'ESTUDIO TECNOLÓGICO';
    const bw = ctx.measureText(badgeTxt).width + 32;
    drawRoundedRect(ctx, innerX + innerW - bw, y + 12, bw, 36, 18);
    ctx.fillStyle = palette.badgeBg;
    ctx.fill();
    ctx.fillStyle = palette.badgeText;
    ctx.fillText(badgeTxt, innerX + innerW - bw + 16, y + 35);
  }

  y += logoSize + 24;
  ctx.strokeStyle = palette.rule;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(innerX, y);
  ctx.lineTo(innerX + innerW, y);
  ctx.stroke();
  y += 28;

  // ================= COMPACT BUSINESS CARD EXPORT =================
  if (format === 'business-card') {
    const qrSize = 200;
    const qrBox = qrSize + 24;
    const qrX = innerX + innerW - qrBox;
    const qrY = y + 10;

    if (qrSourceCanvas) {
      drawRoundedRect(ctx, qrX, qrY, qrBox, qrBox, 18);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = palette.accent;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.drawImage(qrSourceCanvas, qrX + 12, qrY + 12, qrSize, qrSize);
    }

    const leftW = innerW - qrBox - 36;
    ctx.fillStyle = palette.textPrimary;
    ctx.font = 'bold 31px "Playfair Display", Georgia, serif';
    const hLines = wrapLines(
      ctx,
      cleanLabel(flyerData.hookTitle) || 'Software a Medida, Investigación de Ciberdelitos & Asesoramiento IT',
      leftW,
      2,
    );
    for (const hl of hLines) {
      ctx.fillText(hl, innerX, y + 30);
      y += 40;
    }
    y += 14;

    const bullets = [
      'Sistemas POS, Stock, Webs Comerciales y Facturación ARCA',
      'Investigación Digital de Ciberdelitos, Estafas Virtuales y OSINT',
      'Asesoramiento Tecnológico, Auditoría y Protección de Cuentas',
    ];
    ctx.font = 'bold 19px Montserrat, Arial, sans-serif';
    for (const b of bullets) {
      ctx.fillStyle = palette.accent;
      ctx.fillText('✓', innerX, y + 22);
      ctx.fillStyle = palette.textSecondary;
      ctx.fillText(b, innerX + 26, y + 22);
      y += 34;
    }

    const footY = height - pad - 48;
    ctx.strokeStyle = palette.rule;
    ctx.beginPath();
    ctx.moveTo(innerX, footY - 34);
    ctx.lineTo(innerX + innerW, footY - 34);
    ctx.stroke();

    ctx.fillStyle = palette.textPrimary;
    ctx.font = 'bold 20px Montserrat, Arial, sans-serif';
    ctx.fillText('Anahí: +54 358 486-0640  |  Enzo: +54 358 430-2024', innerX, footY);
    ctx.fillStyle = palette.accent;
    ctx.font = 'bold 18px Montserrat, Arial, sans-serif';
    ctx.fillText('riocuarto-web-chi.vercel.app', innerX + innerW - 295, footY);

    const link = document.createElement('a');
    link.download = `tarjeta-riocuarto-web-${theme}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
    return;
  }

  // ================= STORY / POST / BANNER EDITORIAL EXPORT =================
  const isStory = format === 'poster-story';
  const isSquare = format === 'square-post';

  if (isStory) {
    const badgeTxt = (cleanLabel(flyerData.promoBadge) || 'ESTUDIO DE SOFTWARE, CIBERSEGURIDAD & CONSULTORÍA').slice(0, 52);
    ctx.font = 'bold 18px Montserrat, Arial, sans-serif';
    const bw = Math.min(innerW, ctx.measureText(badgeTxt).width + 36);
    drawRoundedRect(ctx, innerX, y, bw, 40, 20);
    ctx.fillStyle = palette.badgeBg;
    ctx.fill();
    ctx.fillStyle = palette.badgeText;
    ctx.fillText(badgeTxt, innerX + 18, y + 26);
    y += 58;
  }

  // Editorial Headline
  const hookSize = isStory ? 46 : isSquare ? 34 : 38;
  ctx.fillStyle = palette.textPrimary;
  ctx.font = `bold ${hookSize}px "Playfair Display", Georgia, serif`;
  const hookLines = wrapLines(
    ctx,
    cleanLabel(flyerData.hookTitle) ||
      'Software a Medida, Investigación de Ciberdelitos & Asesoramiento Profesional.',
    innerW,
    isStory ? 3 : 2,
  );
  for (const hl of hookLines) {
    ctx.fillText(hl, innerX, y + hookSize - 4);
    y += hookSize + 10;
  }
  y += 6;

  // Slogan
  ctx.fillStyle = palette.textSecondary;
  ctx.font = `${isStory ? 21 : isSquare ? 16 : 18}px Montserrat, Arial, sans-serif`;
  const sloganLines = wrapLines(ctx, cleanLabel(flyerData.slogan), innerW, isStory ? 3 : 2);
  for (const sl of sloganLines) {
    ctx.fillText(sl, innerX, y + 18);
    y += isStory ? 27 : 24;
  }
  y += isSquare ? 14 : 18;

  // 3-Panel Real Photography Showcase
  const photos = [
    { img: laptopImg, tag: '01 · SOFTWARE & ARCA', title: 'Sistemas & Webs a Medida' },
    { img: posImg, tag: '02 · COMERCIOS & POS', title: 'Gastronomía, Stock & RRHH' },
    { img: cyberImg, tag: '03 · CIBERSEGURIDAD', title: 'Ciberdelitos & Asesoría' },
  ];
  const photoGap = 18;
  const photoW = (innerW - photoGap * 2) / 3;
  const photoH = isStory ? 225 : isSquare ? 138 : 165;

  photos.forEach((p, idx) => {
    const px = innerX + idx * (photoW + photoGap);
    if (p.img) {
      drawCoverImageRounded(ctx, p.img, px, y, photoW, photoH, 16);
    } else {
      drawRoundedRect(ctx, px, y, photoW, photoH, 16);
      ctx.fillStyle = '#1E1B1B';
      ctx.fill();
    }

    // Dark bottom vignette for crisp caption
    ctx.save();
    drawRoundedRect(ctx, px, y, photoW, photoH, 16);
    ctx.clip();
    const pGrad = ctx.createLinearGradient(0, y + photoH * 0.35, 0, y + photoH);
    pGrad.addColorStop(0, 'rgba(0,0,0,0)');
    pGrad.addColorStop(1, 'rgba(0,0,0,0.88)');
    ctx.fillStyle = pGrad;
    ctx.fillRect(px, y, photoW, photoH);
    ctx.restore();

    drawRoundedRect(ctx, px, y, photoW, photoH, 16);
    ctx.strokeStyle = palette.cardBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#6EE7B7';
    ctx.font = 'bold 13px Montserrat, Arial, sans-serif';
    ctx.fillText(p.tag, px + 14, y + photoH - 34);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px Montserrat, Arial, sans-serif';
    ctx.fillText(p.title, px + 14, y + photoH - 13);
  });

  y += photoH + 24;

  // Services Grid
  const services = (flyerData.mainServices || []).slice(0, 6);
  const cols = isStory ? 1 : 2;
  const colGap = 16;
  const colW = cols === 1 ? innerW : (innerW - colGap) / 2;
  const cardH = isStory ? 74 : isSquare ? 56 : 58;

  services.forEach((srv, idx) => {
    const col = idx % cols;
    const row = Math.floor(idx / cols);
    const cx = innerX + col * (colW + colGap);
    const cy = y + row * (cardH + 12);

    drawRoundedRect(ctx, cx, cy, colW, cardH, 12);
    ctx.fillStyle = palette.cardBg;
    ctx.fill();
    ctx.strokeStyle = palette.cardBorder;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = palette.accent;
    ctx.font = 'bold 21px Montserrat, Arial, sans-serif';
    ctx.fillText('✓', cx + 16, cy + cardH / 2 + 7);

    ctx.fillStyle = palette.textPrimary;
    ctx.font = `bold ${isStory ? 20 : 16}px Montserrat, Arial, sans-serif`;
    const cleanSrv = cleanLabel(srv);
    const srvLines = wrapLines(ctx, cleanSrv, colW - 56, 2);
    if (srvLines.length === 1) {
      ctx.fillText(srvLines[0], cx + 44, cy + cardH / 2 + 6);
    } else {
      ctx.font = `bold ${isStory ? 18 : 14}px Montserrat, Arial, sans-serif`;
      ctx.fillText(srvLines[0], cx + 44, cy + cardH / 2 - 5);
      ctx.fillText(srvLines[1], cx + 44, cy + cardH / 2 + 15);
    }
  });

  const rowsCount = Math.ceil(services.length / cols);
  y += rowsCount * (cardH + 12) + 16;

  // Story extra 3-pillar trust card
  if (isStory) {
    const pillars = [
      'Desarrollo de Software, POS, Facturación ARCA & Webs Comerciales',
      'Investigación de Ciberdelitos, Estafas Virtuales & Evidencia OSINT',
      'Asesoramiento Tecnológico Confidencial & Auditoría de Ciberseguridad',
      cleanLabel(flyerData.guaranteeText) || 'Diagnóstico inicial sin cargo y atención directa con los especialistas',
    ];
    const boxH = pillars.length * 42 + 36;
    drawRoundedRect(ctx, innerX, y, innerW, boxH, 16);
    ctx.fillStyle = palette.badgeBg;
    ctx.fill();

    let py = y + 36;
    ctx.fillStyle = palette.badgeText;
    ctx.font = 'bold 19px Montserrat, Arial, sans-serif';
    for (const pl of pillars) {
      const line = wrapLines(ctx, `• ${pl}`, innerW - 36, 1)[0] || '';
      ctx.fillText(line, innerX + 18, py);
      py += 40;
    }
  }

  // Footer with Contact + Scannable QR
  const qrSize = isStory ? 195 : isSquare ? 132 : 148;
  const qrBox = qrSize + 22;
  const footTop = height - pad - qrBox - 34;

  ctx.strokeStyle = palette.rule;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(innerX, footTop - 16);
  ctx.lineTo(innerX + innerW, footTop - 16);
  ctx.stroke();

  if (qrSourceCanvas) {
    const qrX = innerX + innerW - qrBox;
    drawRoundedRect(ctx, qrX, footTop, qrBox, qrBox, 16);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.drawImage(qrSourceCanvas, qrX + 11, footTop + 11, qrSize, qrSize);
  }

  const contactMaxW = innerW - qrBox - 28;
  let cy = footTop + 26;
  ctx.fillStyle = palette.accent;
  ctx.font = `bold ${isStory ? 19 : 16}px Montserrat, Arial, sans-serif`;
  const ctaTxt = wrapLines(
    ctx,
    cleanLabel(flyerData.callToAction) || 'CONTACTO DIRECTO & CONFIDENCIAL POR WHATSAPP',
    contactMaxW,
    1,
  )[0];
  if (ctaTxt) ctx.fillText(ctaTxt, innerX, cy);

  cy += isStory ? 38 : 30;
  ctx.fillStyle = palette.textPrimary;
  ctx.font = `bold ${isStory ? 24 : 20}px Montserrat, Arial, sans-serif`;
  ctx.fillText('Anahí Gilardi: +54 358 486-0640', innerX, cy);

  cy += isStory ? 34 : 27;
  ctx.fillText('Enzo Girardi:  +54 358 430-2024', innerX, cy);

  cy += isStory ? 32 : 24;
  ctx.fillStyle = palette.textMuted;
  ctx.font = `${isStory ? 17 : 15}px Montserrat, Arial, sans-serif`;
  const locLines = wrapLines(
    ctx,
    `${cleanLabel(flyerData.location) || 'Río Cuarto, Córdoba'}  •  riocuarto-web-chi.vercel.app`,
    contactMaxW,
    2,
  );
  for (const ll of locLines) {
    ctx.fillText(ll, innerX, cy);
    cy += 22;
  }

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

  drawRoundedRect(ctx, 40, 40, width - 80, height - 80, 32);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#4A5D4A';
  ctx.lineWidth = 5;
  ctx.stroke();

  drawRoundedRect(ctx, 80, 80, width - 160, 130, 20);
  ctx.fillStyle = '#4A5D4A';
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px "Playfair Display", Georgia, serif';
  ctx.fillText('Río Cuarto Web', width / 2, 138);
  ctx.font = 'bold 18px Montserrat, Arial, sans-serif';
  ctx.fillText('SOFTWARE A MEDIDA • CIBERDELITOS • ASESORAMIENTO IT', width / 2, 178);

  const qrSize = 610;
  const qrX = (width - qrSize) / 2;
  const qrY = 260;
  ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);

  ctx.fillStyle = '#1E1B1B';
  ctx.font = 'bold 34px "Playfair Display", Georgia, serif';
  ctx.fillText('Escaneá para consulta directa', width / 2, 950);

  ctx.fillStyle = '#4A5D4A';
  ctx.font = 'bold 23px Montserrat, Arial, sans-serif';
  ctx.fillText(`${campaignName} • ${targetIndustry}`, width / 2, 1000);

  ctx.fillStyle = '#57534E';
  ctx.font = '20px Montserrat, Arial, sans-serif';
  ctx.fillText('Anahí Gilardi: +54 358 486-0640  |  Enzo Girardi: +54 358 430-2024', width / 2, 1062);
  ctx.fillText('Atención directa y confidencial • Río Cuarto, Córdoba', width / 2, 1102);

  const slug = campaignName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const link = document.createElement('a');
  link.download = `qr-riocuarto-web-${slug}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
