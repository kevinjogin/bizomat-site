import { Document, ImageRun, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from 'docx';
import { rgb } from 'pdf-lib';
import type { ReportData } from './build';
import { algLogo } from './alg-logo';
import { esc } from './html';
import { Writer } from './pdf';
import { renderWorkbook, csvCell } from './xlsx';
import { displayAmounts, type DeliveryRow } from './alg-delivery';

type WorkBlock = { heading: string; lines: string[] };
type Section = WorkBlock & { blocks: WorkBlock[] };

function cleanText(value: string) {
  return value.replace(/[—–:|·]/gu, ' ').replace(/\s+/gu, ' ').trim();
}

function compact(value: string, limit: number) {
  const text = value.replace(/\s+/gu, ' ').trim();
  const chars = Array.from(text);
  return chars.length > limit ? chars.slice(0, limit - 1).join('') + '…' : text;
}

function executiveSections(r: ReportData): Section[] {
  const c = r.summary.commentary;
  const sections: Section[] = [];
  function add(heading: string, lines: string[], blocks: WorkBlock[] = []) {
    const content = lines.map(cleanText).filter(Boolean);
    if (content.length || blocks.length) sections.push({ heading: cleanText(heading), lines: content, blocks });
  }
  if (!r.algDelivery) throw new Error('Delivery data is required for the ALG report');
  const { rows, actual, forecast, actualByGroup } = r.algDelivery;
  const categories = new Map<string, DeliveryRow[]>();
  for (const row of rows) {
    const category = categories.get(row.groupId);
    if (category) category.push(row);
    else categories.set(row.groupId, [row]);
  }

  add('Executive summary', [c.summary || '']);
  add('Decisions required', [c.decisions || '']);
  if (!categories.size) add('Delivery highlights', ['No reportable tasks recorded in this period.']);
  const workSections = [
    ['delivery', 'Delivery highlights'],
    ['priorities', 'Next period priorities'],
    ['upcoming', 'Upcoming forecast'],
  ] as const;
  for (const [id, category] of categories) {
    const blocks: WorkBlock[] = workSections.map(([section, heading]) => ({
      heading,
      lines: category.filter(row => row.section === section).map(row => {
        const cost = displayAmounts(row.actual) || 'Cost unrecorded';
        return cleanText(row.name + ' (' + row.status + ', ' + cost + ')');
      }),
    })).filter(block => block.lines.length);
    const subtotal = actualByGroup.get(id);
    if (subtotal?.size) blocks.push({ heading: 'Category cost', lines: ['Recorded in period ' + displayAmounts(subtotal)] });
    add(category[0].group || 'Other work', [], blocks);
  }

  const capex: string[] = [];
  for (const totals of r.finance?.byRole ?? []) {
    const recorded = new Set(r.finance?.columns.filter(col => col.currency === totals.currency && col.count).map(col => col.role));
    if (!recorded.has('approved_budget')) continue;
    if (totals.approvedBudget) capex.push('Approved budget ' + totals.approvedBudget.display);
    if (recorded.has('actual_cost') && totals.actualCost) capex.push('Actual cost to date ' + totals.actualCost.display);
    if (recorded.has('committed') && totals.committed) capex.push('Open commitments ' + totals.committed.display);
    if (recorded.has('estimated_cost') && totals.estimatedCost) capex.push('Estimated cost at completion ' + totals.estimatedCost.display);
  }
  add('Cost totals', ['Total cost recorded in period ' + (displayAmounts(actual) || 'Not recorded'),
    ...(forecast.size ? ['Forecast cost remaining on open work ' + displayAmounts(forecast)] : []), ...capex]);
  add('Next period priorities', [c.nextPriorities || '']);
  return sections;
}

export async function executiveExport(r: ReportData, format: 'html' | 'docx' | 'pdf' | 'xlsx' | 'csv'): Promise<Uint8Array> {
  const title = 'Operation Excellence';
  const subtitle = compact(cleanText(r.meta.projectName), 70) + ' (' + r.meta.period.label + ')';
  const authors = 'Kevin Jogin & Ranjeet Singh';
  const author = 'Prepared by ' + authors;
  const o = r.overview;
  const status = o.hasStatusColumn && o.total ? r.summary.status.label : 'Status unavailable';
  const metrics = [['Completion', o.hasStatusColumn && o.total ? o.percent + '%' : 'Unavailable'], ['Completed of total', o.completed + ' of ' + o.total], ['Blocked', String(o.blocked)], ['Overdue', String(o.overdue)]];
  r.meta.organisation = 'Alchin Long Group';
  r.meta.title = title + ' Executive report';
  r.meta.typeLabel = r.meta.title;
  const sections = executiveSections(r);
  if (format === 'xlsx' || format === 'csv') {
    const summary = [[title], [subtitle], [author], ...metrics, ...sections.flatMap(section => [
      [section.heading], ...section.lines.map(line => ['• ' + line]),
      ...section.blocks.flatMap(block => [[block.heading], ...block.lines.map(line => ['• ' + line])]),
    ])];
    const deliveries = [['Category', 'Task', 'Status', 'Recorded period cost'], ...r.algDelivery!.rows.map(row => [cleanText(row.group), cleanText(row.name), cleanText(row.status), displayAmounts(row.actual) || 'Not recorded'])];
    if (format === 'csv') return new TextEncoder().encode([...summary, [], ...deliveries].map(row => row.map(csvCell).join(',')).join('\r\n'));
    return renderWorkbook(r, [
      { name: 'Monthly brief', rows: summary, header: -1, widths: [88, 16], portrait: true },
      { name: 'Category detail', rows: deliveries, header: 0, widths: [24, 50, 20, 26], portrait: true },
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
      para(subtitle), para(author, 18), para('Period end status ' + status, 22, true),
      new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [new TableRow({ children: metrics.map(([label, value]) => new TableCell({
        width: { size: 25, type: WidthType.PERCENTAGE }, shading: { fill: 'EFF3F8' }, children: [para(label, 17), para(value, 26, true)],
      })) })] }),
    ];
    for (const section of sections) {
      const heading = new Paragraph({
        keepNext: true, spacing: { before: 150, after: 35 },
        children: [new TextRun({ text: section.heading, bold: true, color: '152E50', size: 24 })],
      });
      children.push(heading, ...section.lines.map(line => para('•  ' + line)));
      for (const block of section.blocks) {
        children.push(new Paragraph({
          keepNext: true, spacing: { before: 85, after: 40 },
          children: [new TextRun({ text: block.heading, bold: true, color: '4A607C', size: 20 })],
        }), ...block.lines.map(line => para('•  ' + line)));
      }
    }
    const page = { size: { width: 11906, height: 16838 }, margin: { top: 840, bottom: 840, left: 900, right: 900 } };
    return new Uint8Array(await Packer.toArrayBuffer(new Document({ title: r.meta.title, creator: authors, sections: [{ properties: { page }, children }] })));
  }
  if (format === 'pdf') {
    const w = await Writer.create();
    const img = await w.doc.embedPng(logo);
    w.doc.setTitle(r.meta.title);
    const navy = rgb(.07,.17,.31);
    w.newPage();
    w.page.drawImage(img, { x: 446, y: w.y - 37, width: 96, height: 37 });
    w.text('EXECUTIVE REPORT', { size: 10, bold: true, color: rgb(.7,.06,.14) });
    w.text(title, { size: 23, bold: true, color: navy });
    for (const line of [subtitle, author]) w.text(line, { size: 10 });
    w.text('Period end status ' + status, { size: 12, bold: true, gap: 9 });
    const width = w.width / metrics.length;
    metrics.forEach(([label, value], j) => {
      const x = 46 + j * width;
      w.page.drawRectangle({ x, y: w.y - 44, width: width - 2, height: 44, color: rgb(.93,.95,.97) });
      w.page.drawText(label, { x: x+9, y: w.y-14, font: w.font, size: 9, color: navy });
      w.page.drawText(value, { x: x+9, y: w.y-34, font: w.bold, size: 16, color: navy });
    });
    w.y -= 50;
    for (const section of sections) {
      w.ensure(section.blocks.length ? 82 : 50);
      w.h3(section.heading);
      if (section.lines.length) w.bullets(section.lines);
      for (const block of section.blocks) {
        w.ensure(36);
        w.text(block.heading, { bold: true, color: navy, gap: 3 });
        w.bullets(block.lines);
      }
    }
    const pages = w.doc.getPages();
    pages.forEach((page, i) => {
      page.drawText('Alchin Long Group', { x: 46, y: 29, size: 9, font: w.font, color: navy });
      page.drawText((i + 1) + ' of ' + pages.length, { x: 520, y: 29, size: 9, font: w.font });
    });
    return w.doc.save();
  }
  const htmlList = (lines: string[]) => lines.length ? '<ul>' + lines.map(line => '<li>' + esc(line) + '</li>').join('') + '</ul>' : '';
  const htmlSections = sections.map(section =>
    '<section><h2>' + esc(section.heading) + '</h2>' + htmlList(section.lines) +
    section.blocks.map(block => '<h3>' + esc(block.heading) + '</h3>' + htmlList(block.lines)).join('') + '</section>',
  ).join('');
  return new TextEncoder().encode(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(r.meta.title)}</title><style>
    @page{size:A4 portrait;margin:15mm}*{box-sizing:border-box}body{margin:0;background:#f3f5f7;color:#152e50;font:10.5pt/1.35 Arial,sans-serif}article{max-width:190mm;margin:10px auto;padding:8mm;background:white}header img{float:right;width:30mm}small{color:#a3142a;font-weight:bold;letter-spacing:.1em}h1{margin:4px 0;font-size:24pt}h2{font-size:13pt;border-bottom:1px solid #c9d1dc;margin:12px 0 4px}h3{font-size:10pt;color:#4a607c;margin:7px 0 2px}p{margin:3px 0;overflow-wrap:anywhere}.metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:3px;margin:8px 0}.metrics div{background:#edf1f6;padding:8px}.metrics b{display:block;font-size:17pt}ul{padding-left:18px;margin:4px 0}li{margin:3px 0;overflow-wrap:anywhere}footer{margin-top:16px;color:#506078;font-size:9pt}@media print{body{background:white}article{max-width:none;margin:0;padding:0}.metrics{print-color-adjust:exact}h2,h3{break-after:avoid}li{break-inside:avoid}}
    </style></head><body><article><header><img alt="Alchin Long Group" src="data:image/png;base64,${algLogo}"><small>EXECUTIVE REPORT</small><h1>${title}</h1><p>${esc(subtitle)}</p><p>${esc(author)}</p></header><h2>Period end status ${esc(status)}</h2><div class="metrics">${metrics.map(([l,v])=>'<div>'+esc(l)+'<b>'+esc(v)+'</b></div>').join('')}</div>${htmlSections}<footer>Alchin Long Group</footer></article></body></html>`);
}
