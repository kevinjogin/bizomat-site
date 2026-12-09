import { Document, ImageRun, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from 'docx';
import { rgb } from 'pdf-lib';
import type { ReportData } from './build';
import { algLogo } from './alg-logo';
import { esc } from './html';
import { Writer } from './pdf';
import { renderWorkbook, csvCell } from './xlsx';
import { addAmounts, displayAmounts, type DeliveryRow } from './alg-delivery';

type Section = { heading: string; lines: string[] };

function compact(value: string, limit: number) {
  const text = value.replace(/\s+/gu, ' ').trim();
  const chars = Array.from(text);
  return chars.length > limit ? chars.slice(0, limit - 1).join('') + '…' : text;
}

function executivePages(r: ReportData): Section[][] {
  const c = r.summary.commentary;
  const main: Section[] = [];
  const detail: Section[] = [];
  function add(page: Section[], heading: string, lines: string[]) {
    const content = lines.map(s => compact(s, 240)).filter(Boolean);
    if (content.length) page.push({ heading, lines: content });
  }
  if (!r.algDelivery) throw new Error('Delivery data is required for the ALG report');
  const { rows, actual, forecast } = r.algDelivery;
  const cost = (row: DeliveryRow) => displayAmounts(row.actual) || 'cost unrecorded';
  add(main, 'Executive summary', [c.summary || '']);
  const singles = rows.length <= 8 ? rows : rows.slice(0, 4);
  const highlights = singles.map(row => row.status + ' · ' + compact(row.name, 75) + ' — ' + cost(row));
  if (singles.length < rows.length) {
    const remainder = rows.slice(singles.length);
    const groups = new Map<string, DeliveryRow[]>();
    for (const row of remainder) {
      const list = groups.get(row.group) ?? [];
      list.push(row);
      groups.set(row.group, list);
    }
    const ranked = Array.from(groups.entries()).sort((a,b) => b[1].length - a[1].length);
    const buckets = ranked.length <= 4 ? ranked : [...ranked.slice(0,3), ['Other workstreams', ranked.slice(3).flatMap(([,items]) => items)] as [string, DeliveryRow[]]];
    for (const [name, items] of buckets) {
      const total = new Map<string,bigint>();
      const counts = new Map<string,number>();
      for (const item of items) {
        addAmounts(total, item.actual);
        counts.set(item.status, (counts.get(item.status) ?? 0) + 1);
      }
      highlights.push(compact(name, 45) + ' · ' + Array.from(counts, ([status, n]) => n + ' ' + status.toLowerCase()).join(', ') + ' — ' + (displayAmounts(total) || 'cost unrecorded'));
    }
  }
  add(main, 'Delivery highlights', highlights.length ? highlights : ['No deliveries or project updates recorded for this period.']);
  add(detail, 'Cost totals', ['Total cost recorded in period · ' + (displayAmounts(actual) || 'Not recorded'),
    ...(forecast.size ? ['Forecast cost remaining on open work · ' + displayAmounts(forecast)] : [])]);
  add(detail, 'Decisions required', [c.decisions || '']);
  add(detail, 'Next period priorities', [c.nextPriorities || '', ...r.next.planned.slice(0, 2).map(x => compact(x.name, 70) + (x.due ? ' · ' + x.due : ''))]);
  // Reserve room for the masthead and figures. Keep whole sections together on a second page when needed.
  const weight = [...main, ...detail].reduce((n, s) => n + 2 + s.lines.reduce((m, l) => m + Math.ceil(l.length / 60), 0), 0);
  return detail.length && weight > 24 ? [main, detail] : [[...main, ...detail]];
}

export async function executiveExport(r: ReportData, format: 'html' | 'docx' | 'pdf' | 'xlsx' | 'csv'): Promise<Uint8Array> {
  const title = 'Operation Excellence';
  const subtitle = compact(r.meta.projectName, 70) + '  |  ' + r.meta.period.label;
  const authors = 'Kevin Jogin & Ranjeet Singh';
  const author = 'Prepared by ' + authors;
  const o = r.overview;
  const status = o.hasStatusColumn && o.total ? r.summary.status.label : 'Status unavailable';
  const metrics = [['Completion', o.hasStatusColumn && o.total ? o.percent + '%' : '—'], ['Completed / total', o.completed + ' / ' + o.total], ['Blocked', String(o.blocked)], ['Overdue', String(o.overdue)]];
  r.meta.organisation = 'Alchin Long Group';
  r.meta.title = title + ' — Executive report';
  r.meta.typeLabel = r.meta.title;
  const pages = executivePages(r);
  if (format === 'xlsx' || format === 'csv') {
    const summary = [[title], [subtitle], [author], ...metrics, ...pages.flat().flatMap(s => [[s.heading], ...s.lines.map(line => ['• ' + line])])];
    const deliveries = [['Workstream', 'Delivery / update', 'Status', 'Recorded period cost'], ...r.algDelivery!.rows.map(row => [row.group, row.name, row.status, displayAmounts(row.actual) || 'Not recorded'])];
    if (format === 'csv') return new TextEncoder().encode([...summary, [], ...deliveries].map(row => row.map(csvCell).join(',')).join('\r\n'));
    return renderWorkbook(r, [
      { name: 'Monthly brief', rows: summary, header: -1, widths: [88, 16], portrait: true },
      { name: 'Delivery detail', rows: deliveries, header: 0, widths: [24, 50, 20, 26], portrait: true },
    ]);
  }
  const logo = Uint8Array.from(atob(algLogo), c => c.charCodeAt(0));
  if (format === 'docx') {
    const para = (text: string, size = 21, bold = false, color = '152E50') => new Paragraph({
      spacing: { after: 65, line: 245 }, children: [new TextRun({ text, size, bold, color, font: 'Calibri' })],
    });
    const children: (Paragraph | Table)[] = [
      new Paragraph({ children: [new ImageRun({ type: 'png', data: logo, transformation: { width: 114, height: 44 } })] }),
      para(title, 40, true), para('EXECUTIVE REPORT', 20, true, 'AA1629'),
      para(subtitle), para(author, 18), para('Period-end status · ' + status, 22, true),
      new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [new TableRow({ children: metrics.map(([label, value]) => new TableCell({
        width: { size: 25, type: WidthType.PERCENTAGE }, shading: { fill: 'EFF3F8' }, children: [para(label, 17), para(value, 26, true)],
      })) })] }),
    ];
    pages.forEach((sections, i) => {
      if (i) children.push(new Paragraph({ pageBreakBefore: true, text: title + ' · ' + subtitle }));
      for (const s of sections) {
        children.push(new Paragraph({ keepNext: true, spacing: { before: 150, after: 35 }, children: [new TextRun({ text: s.heading, bold: true, color: '152E50', size: 24 })] }),  ...s.lines.map(line => para('•  ' + line)));
      }
    });
    const page = { size: { width: 11906, height: 16838 }, margin: { top: 840, bottom: 840, left: 900, right: 900 } };
    return new Uint8Array(await Packer.toArrayBuffer(new Document({ title: r.meta.title, creator: authors, sections: [{ properties: { page }, children }] })));
  }
  if (format === 'pdf') {
    const w = await Writer.create();
    const img = await w.doc.embedPng(logo);
    w.doc.setTitle(r.meta.title);
    const navy = rgb(.07,.17,.31);
    pages.forEach((sections, i) => {
      w.newPage();
      if (!i) {
        w.page.drawImage(img, { x: 446, y: w.y - 37, width: 96, height: 37 });
        w.text('EXECUTIVE REPORT', { size: 10, bold: true, color: rgb(.7,.06,.14) });
        w.text(title, { size: 23, bold: true, color: navy });
        for (const line of [subtitle, author]) w.text(line, { size: 10 });
        w.text('Period-end status · ' + status, { size: 12, bold: true, gap: 9 });
        const width = w.width / metrics.length;
        metrics.forEach(([label, value], j) => {
          const x = 46 + j * width;
          w.page.drawRectangle({ x, y: w.y - 44, width: width - 2, height: 44, color: rgb(.93,.95,.97) });
          w.page.drawText(label, { x: x+9, y: w.y-14, font: w.font, size: 9, color: navy });
          w.page.drawText(value, { x: x+9, y: w.y-34, font: w.bold, size: 16, color: navy });
        });
        w.y -= 50;
      } else { w.text(title, { size: 16, bold: true }); w.text(subtitle); }
      for (const s of sections) { w.h3(s.heading); w.bullets(s.lines); }
      w.page.drawText('Alchin Long Group', { x: 46, y: 29, size: 9, font: w.font, color: navy });
      w.page.drawText((i+1) + ' / ' + pages.length, { x: 520, y: 29, size: 9, font: w.font });
    });
    return w.doc.save();
  }
  return new TextEncoder().encode(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(r.meta.title)}</title><style>
    @page{size:A4 portrait;margin:15mm}*{box-sizing:border-box}body{margin:0;background:#f3f5f7;color:#152e50;font:10.5pt/1.35 Arial,sans-serif}article{max-width:190mm;margin:10px auto;padding:8mm;background:white}header img{float:right;width:30mm}small{color:#a3142a;font-weight:bold;letter-spacing:.1em}h1{margin:4px 0;font-size:24pt}h2{font-size:13pt;border-bottom:1px solid #c9d1dc;margin:12px 0 4px}p{margin:3px 0;overflow-wrap:anywhere}.metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:3px;margin:8px 0}.metrics div{background:#edf1f6;padding:8px}.metrics b{display:block;font-size:17pt}ul{padding-left:18px;margin:4px 0}li{margin:3px 0;overflow-wrap:anywhere}footer{margin-top:16px;color:#506078;font-size:9pt}@media print{body{background:white}article{max-width:none;margin:0;padding:0;break-after:page}article:last-child{break-after:auto}.metrics{print-color-adjust:exact}section{break-inside:avoid}}
    </style></head><body>${pages.map((sections,i) => `<article>${i ? '<b>'+esc(title)+'</b><p>'+esc(subtitle)+'</p>' : `<header><img alt="Alchin Long Group" src="data:image/png;base64,${algLogo}"><small>EXECUTIVE REPORT</small><h1>${title}</h1><p>${esc(subtitle)}</p><p>${esc(author)}</p></header><h2>Period-end status · ${esc(status)}</h2><div class="metrics">${metrics.map(([l,v])=>'<div>'+esc(l)+'<b>'+esc(v)+'</b></div>').join('')}</div>`}${sections.map(s=>'<section><h2>'+esc(s.heading)+'</h2>'+'<ul>'+s.lines.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>'+'</section>').join('')}<footer>Alchin Long Group · ${i+1} / ${pages.length}</footer></article>`).join('')}</body></html>`);
}
