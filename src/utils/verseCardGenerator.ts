import { preservesSource } from '../data/manjariWorks';
import { bookImprint, type Artwork } from '../data/artwork';
import QRCode from 'qrcode';
import { normalizeShastricPunctuation, splitSpeakerLine } from './shastraFormatter';
import type { ReadingTheme } from './readingTheme';

export type CardFormat = 'post' | 'story';

export interface VerseCardOptions {
  shloka: string;
  transliteration?: string;
  granthaTitle: string;
  khandaName: string;
  adhyayaTitle: string;
  verseNum: number | string;
  reference: string;
  sourceUrl: string;
  bookId?: string;
  illustration?: Artwork;
}

const sanskrit = '"Tiro Devanagari Sanskrit", serif';
const latin = '"Newsreader Variable", Georgia, serif';

const palettes: Record<ReadingTheme, { edge: string; center: string; ink: string; secondary: string; gold: string }> = {
  parchment: { edge: '#f4d697', center: '#fff9e7', ink: '#38241b', secondary: '#624932', gold: '#925618' },
  sepia: { edge: '#c8a678', center: '#f6e4c5', ink: '#35251a', secondary: '#5f4734', gold: '#73491e' },
  obsidian: { edge: '#141418', center: '#24222d', ink: '#fff1dc', secondary: '#d1c2ac', gold: '#ecbf71' },
};

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const graphemes = new Intl.Segmenter('sa', { granularity: 'grapheme' });
  return text.split(/\r?\n/).flatMap((line) => {
    const rows: string[] = [];
    let row = '';
    for (const word of line.trim().split(/\s+/)) {
      const next = row ? row + ' ' + word : word;
      if (ctx.measureText(next).width <= width) {
        row = next;
        continue;
      }
      if (row) rows.push(row);
      row = '';
      for (const { segment } of graphemes.segment(word)) {
        if (row && ctx.measureText(row + segment).width > width) {
          rows.push(row);
          row = '';
        }
        row += segment;
      }
    }
    rows.push(row);
    return rows;
  });
}

export async function drawVerseCardToCanvas(
  options: VerseCardOptions, format: CardFormat, theme: ReadingTheme, page = 0,
): Promise<{ canvas: HTMLCanvasElement; pageCount: number }> {
  await Promise.all([
    document.fonts.load('48px ' + sanskrit, options.granthaTitle + ' ' + options.shloka),
    document.fonts.load('30px ' + latin, options.transliteration ?? 'Yugala Shastra'),
  ]);
  await document.fonts.ready;

  const canvas = document.createElement('canvas');
  const width = canvas.width = 1080;
  const height = canvas.height = format === 'story' ? 1920 : 1080;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  ctx.letterSpacing = '0px';
  ctx.direction = 'ltr';
  ctx.textRendering = 'optimizeLegibility';

  const imprint = bookImprint(options.bookId);
  let illustration: HTMLImageElement | undefined;
  if (options.illustration) {
    const image = new Image();
    image.src = options.illustration.src;
    try {
      await image.decode();
      illustration = image;
    } catch { /* Keep the full verse shareable when an illustration is offline. */ }
  }
  const colors = { ...palettes[theme] };
  if (theme === 'parchment' && options.bookId === 'mahabharata') { colors.edge = '#f2bb91'; colors.gold = '#9b391e'; }
  if (theme === 'parchment' && options.bookId === 'vayu-purana') { colors.edge = '#f4c99c'; colors.gold = '#8c4c29'; }
  if (theme === 'parchment' && options.bookId === 'lakshmi-tantram') { colors.edge = '#f2d399'; colors.gold = '#7c1c20'; }
  if (theme === 'parchment' && options.bookId === 'srimad-bhagavatam') { colors.edge = '#f1d17f'; colors.gold = '#825811'; }
  const qr = document.createElement('canvas');
  await QRCode.toCanvas(qr, options.sourceUrl, { errorCorrectionLevel: 'M', margin: 4, scale: 6 });

  const centerX = width / 2;
  const story = format === 'story';
  const inset = story ? 96 : 48;
  const gradient = ctx.createRadialGradient(centerX, height * 0.4, 90, centerX, height * 0.47, height * 0.66);
  gradient.addColorStop(0, colors.center);
  gradient.addColorStop(1, colors.edge);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = colors.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(36, inset, width - 72, height - 2 * inset);
  ctx.globalAlpha = 0.55;
  ctx.strokeRect(48, inset + 12, width - 96, height - 2 * (inset + 12));
  ctx.globalAlpha = 1;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const start = story ? 232 : 123;
  const imprintInk = theme === 'obsidian' ? colors.gold : imprint.ink;
  ctx.save();
  ctx.translate(centerX - 43, start - 27);
  ctx.scale(1.35, 1.35);
  ctx.lineWidth = 1.8;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = imprintInk;
  ctx.stroke(new Path2D(imprint.path));
  ctx.restore();
  ctx.fillStyle = colors.gold;
  ctx.fillRect(centerX - 175, start, 105, 2);
  ctx.fillRect(centerX + 70, start, 105, 2);
  ctx.fillStyle = colors.ink;
  ctx.font = '40px ' + sanskrit;
  ctx.fillText(options.granthaTitle, centerX, start + 68, 870);
  ctx.fillStyle = colors.secondary;
  ctx.font = '28px ' + latin;
  ctx.fillText(options.reference, centerX, start + 115, 870);
  ctx.fillStyle = colors.gold;
  ctx.fillRect(centerX - 74, start + 148, 148, 2);

  const qrSize = Math.min(184, qr.width);
  const qrX = width - qrSize - 95;
  const qrY = height - qrSize - (story ? 225 : 84);
  const textTop = start + 162;
  const textBottom = qrY - (illustration && story ? 48 : 26);
  const available = textBottom - textTop;

  const speech = splitSpeakerLine(options.shloka, options.transliteration);
  const main = options.bookId && preservesSource(options.bookId) ? options.shloka : (speech ? speech.heading + '\n' : '') + normalizeShastricPunctuation(speech?.verse ?? options.shloka);
  const iast = options.transliteration?.trim() || '';
  let fontSize = story ? 69 : 58;
  let blocks: { lines: string[]; font: string; leading: number; color: string }[] = [];
  let needed = 0;
  do {
    const sanskritFont = fontSize + 'px ' + sanskrit;
    const latinSize = Math.round(fontSize * 0.72);
    const latinFont = latinSize + 'px ' + latin;
    ctx.font = sanskritFont;
    blocks = [{ lines: wrap(ctx, main, 875), font: sanskritFont, leading: fontSize * 1.51, color: colors.ink }];
    if (iast) {
      ctx.font = latinFont;
      blocks.push({ lines: wrap(ctx, iast, 840), font: latinFont, leading: latinSize * 1.38, color: colors.secondary });
    }
    needed = blocks.reduce((total, block) => total + block.leading * block.lines.length, 0) + (iast ? 14 : 0);
    fontSize -= 2;
  } while (needed > available && fontSize >= 36);
  // Paginate at whole shaped lines once reducing the font further would hurt readability.
  type Line = { text: string; font: string; color: string; height: number; gap: number };
  const pages: { lines: Line[]; height: number }[] = [{ lines: [], height: 0 }];
  for (const [blockIndex, block] of blocks.entries()) {
    for (const [index, text] of block.lines.entries()) {
      let sheet = pages[pages.length - 1];
      let gap = blockIndex && index === 0 ? 14 : 0;
      if (sheet.lines.length && sheet.height + gap + block.leading > available) {
        sheet = { lines: [], height: 0 };
        pages.push(sheet);
        gap = 0;
      }
      sheet.lines.push({ text, font: block.font, color: block.color, height: block.leading, gap });
      sheet.height += block.leading + gap;
    }
  }
  const pageIndex = Math.min(page, pages.length - 1);
  const sheet = pages[pageIndex];
  // Short verses stay close to the heading even when the story canvas has room to spare.
  const topPadding = Math.min((available - sheet.height) / 2, story ? 140 : 38);
  let lineY = textTop + topPadding;
  for (const line of sheet.lines) {
    ctx.font = line.font;
    ctx.fillStyle = line.color;
    lineY += line.gap;
    ctx.fillText(line.text, centerX, lineY + line.height / 2);
    lineY += line.height;
  }
  if (pages.length > 1) {
    ctx.font = '24px ' + latin;
    ctx.fillStyle = colors.gold;
    ctx.fillText((pageIndex + 1) + ' / ' + pages.length, centerX, height - inset - 28);
  }

  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(qr, qrX, qrY, qrSize, qrSize);
  let captionLeft = 96;
  if (illustration) {
    const plateWidth = story ? 306 : 232;
    const plateHeight = story ? qrSize + 68 : qrSize;
    const plateX = 88;
    const plateY = qrY - (plateHeight - qrSize) / 2;
    ctx.fillStyle = colors.center;
    ctx.fillRect(plateX, plateY, plateWidth, plateHeight);
    ctx.strokeStyle = colors.gold;
    ctx.strokeRect(plateX, plateY, plateWidth, plateHeight);
    const scale = Math.min((plateWidth - 12) / illustration.naturalWidth, (plateHeight - 12) / illustration.naturalHeight);
    const w = illustration.naturalWidth * scale;
    const h = illustration.naturalHeight * scale;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(illustration, plateX + (plateWidth - w) / 2, plateY + (plateHeight - h) / 2, w, h);
    captionLeft = plateX + plateWidth + 20;
  }
  const captionWidth = qrX - captionLeft - 18;
  const captionX = captionLeft + captionWidth / 2;
  ctx.fillStyle = colors.gold;
  ctx.font = '37px ' + latin;
  ctx.fillText('Yugala Shastra', captionX, qrY + qrSize * 0.43, captionWidth);
  ctx.fillStyle = colors.secondary;
  ctx.font = '23px system-ui';
  ctx.fillText(new URL(options.sourceUrl).host, captionX, qrY + qrSize * 0.65, captionWidth);
  return { canvas, pageCount: pages.length };
}
