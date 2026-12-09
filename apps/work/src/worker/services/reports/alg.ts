import { AlignmentType, BorderStyle, Document, ImageRun, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from 'docx';
import { rgb } from 'pdf-lib';
import type { ReportData } from './build';
import { algLogo } from './alg-logo';
import { esc, fmtDay } from './html';
import { Writer } from './pdf';
import { renderWorkbook, csvCell } from './xlsx';
import { displayAmounts, type DeliveryRow } from './alg-delivery';

type TaskCells = [task: string, status: string, cost: string];
type Section = { heading: string; lines: string[]; table?: TaskCells[]; subtotal?: string };
const TASK_HEADERS = ['Task', 'Status', 'Cost or price'];
const TASK_WIDTHS = [58, 19, 23];

function taskCells(row: DeliveryRow): TaskCells {
  const periodCost = Array.from(row.actual.values()).some(amount => amount !== 0n);
  const actual = periodCost
    ? 'Actual ' + displayAmounts(row.actual)
    : row.actualToDate.size ? 'Actual to date ' + displayAmounts(row.actualToDate) : '';
  const amounts = [
    actual,
    row.price.size ? 'Price ' + displayAmounts(row.price) : '',
  ].filter(Boolean);
  return [cleanText(row.name), cleanText(row.status), amounts.join(', ') || 'Not recorded'];
}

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
  function add(heading: string, lines: string[]) {
    const content = lines.map(cleanText).filter(Boolean);
    if (content.length) sections.push({ heading: cleanText(heading), lines: content });
  }
  if (!r.algDelivery) throw new Error('Delivery data is required for the ALG report');
  const { rows, actual, forecast, actualByCategory, priceByCategory, completedPrices, openPrices } = r.algDelivery;
  const categories = new Map<string, DeliveryRow[]>();
  for (const row of rows) {
    const category = categories.get(row.category);
    if (category) category.push(row);
    else categories.set(row.category, [row]);
  }

  add('Executive summary', [c.summary || '']);
  add('Decisions required', [c.decisions || '']);
  if (!categories.size) add('Categories', ['No reportable tasks recorded in this period.']);
  for (const [name, category] of categories) {
    const subtotal = actualByCategory.get(name);
    const prices = priceByCategory.get(name);
    const subtotals = [
      subtotal?.size ? 'Category actual cost ' + displayAmounts(subtotal) : '',
      prices?.size ? 'Category recorded prices ' + displayAmounts(prices) : '',
    ].filter(Boolean);
    sections.push({
      heading: cleanText(name) || 'Uncategorised',
      lines: [],
      table: category.map(taskCells),
      subtotal: subtotals.join(', ') || undefined,
    });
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
    ...(forecast.size ? ['Forecast cost remaining on open work ' + displayAmounts(forecast)] : []),
    ...(completedPrices.size ? ['Recorded prices on completed work ' + displayAmounts(completedPrices)] : []),
    ...(openPrices.size ? ['Recorded prices on open work ' + displayAmounts(openPrices)] : []), ...capex]);
  add('Next period notes', [c.nextPriorities || '']);
  return sections;
}

export async function executiveExport(r: ReportData, format: 'html' | 'docx' | 'pdf' | 'xlsx' | 'csv'): Promise<Uint8Array> {
  const title = 'Operation Excellence';
  const subtitle = compact(cleanText(r.meta.projectName), 70) + ' (' + r.meta.period.label + ')';
  const reportDate = 'Report date ' + fmtDay(r.meta.generatedAt, r.meta.period.timezone);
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
    const summary = [[title], [subtitle], [reportDate], [author], ...metrics, ...sections.flatMap(section => [
      [section.heading], ...section.lines.map(line => [line]),
      ...(section.table ? [TASK_HEADERS, ...section.table] : []),
      ...(section.subtotal ? [[section.subtotal]] : []),
    ])];
    const deliveries = [['Category', ...TASK_HEADERS], ...r.algDelivery!.rows.map(row => [cleanText(row.category), ...taskCells(row)])];
    if (format === 'csv') return new TextEncoder().encode([...summary, [], ...deliveries].map(row => row.map(csvCell).join(',')).join('\r\n'));
    return renderWorkbook(r, [
      { name: 'Monthly brief', rows: summary, header: -1, widths: [60, 22, 23], portrait: true },
      { name: 'Category detail', rows: deliveries, header: 0, widths: [24, 50, 20, 26], portrait: true },
    ]);
  }
  const logo = Uint8Array.from(atob(algLogo), c => c.charCodeAt(0));
  if (format === 'docx') {
    const para = (text: string, size = 21, bold = false, color = '152E50', alignment?: typeof AlignmentType.RIGHT) => new Paragraph({
      alignment, spacing: { after: 65, line: 245 }, children: [new TextRun({ text, size, bold, color, font: 'Calibri' })],
    });
    const children: (Paragraph | Table)[] = [
      new Paragraph({ children: [new ImageRun({ type: 'png', data: logo, transformation: { width: 114, height: 44 } })] }),
      para(title, 40, true), para('EXECUTIVE REPORT', 20, true, 'AA1629'),
      para(subtitle), para(reportDate, 18), para(author, 18), para('Period end status ' + status, 22, true),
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
      if (section.table) {
        const row = (cells: string[], header = false) => new TableRow({
          tableHeader: header,
          cantSplit: true,
          children: cells.map((text, index) => new TableCell({
            width: { size: TASK_WIDTHS[index], type: WidthType.PERCENTAGE },
            ...(header ? { shading: { fill: 'EFF3F8' } } : {}),
            children: [para(text, 19, header, '152E50', index === 2 ? AlignmentType.RIGHT : undefined)],
          })),
        });
        children.push(new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: {
            top: { style: BorderStyle.NONE }, left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
            bottom: { style: BorderStyle.SINGLE, size: 4, color: 'DCE3EB' },
            insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: 'DCE3EB' },
            insideVertical: { style: BorderStyle.NONE },
          },
          rows: [row(TASK_HEADERS, true), ...section.table.map(cells => row(cells))],
        }));
      }
      if (section.subtotal) children.push(para(section.subtotal, 20, true, '152E50', AlignmentType.RIGHT));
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
    for (const line of [subtitle, reportDate, author]) w.text(line, { size: 10 });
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
      w.ensure(section.table ? 77 : 55);
      w.h3(section.heading);
      if (section.lines.length) w.bullets(section.lines);
      if (section.table) w.table(TASK_HEADERS, section.table, TASK_WIDTHS, { size: 9, continuedTitle: section.heading, alignRight: [2] });
      if (section.subtotal) w.text(section.subtotal, { bold: true, color: navy, gap: 6 });
    }
    const pages = w.doc.getPages();
    pages.forEach((page, i) => {
      page.drawText('Alchin Long Group', { x: 46, y: 29, size: 9, font: w.font, color: navy });
      page.drawText((i + 1) + ' of ' + pages.length, { x: 520, y: 29, size: 9, font: w.font });
    });
    return w.doc.save();
  }
  const htmlList = (lines: string[]) => lines.length ? '<ul>' + lines.map(line => '<li>' + esc(line) + '</li>').join('') + '</ul>' : '';
  const htmlTaskTable = (rows: TaskCells[]) =>
    '<table class="tasks"><colgroup><col style="width:58%"><col style="width:19%"><col style="width:23%"></colgroup>' +
    '<thead><tr>' + TASK_HEADERS.map(title => '<th scope="col">' + esc(title) + '</th>').join('') + '</tr></thead>' +
    '<tbody>' + rows.map(cells => '<tr>' + cells.map(value => '<td>' + esc(value) + '</td>').join('') + '</tr>').join('') + '</tbody></table>';
  const htmlSections = sections.map(section =>
    '<section><h2>' + esc(section.heading) + '</h2>' + htmlList(section.lines) +
    (section.table ? htmlTaskTable(section.table) : '') +
    (section.subtotal ? '<p class="subtotal">' + esc(section.subtotal) + '</p>' : '') + '</section>',
  ).join('');
  return new TextEncoder().encode(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(r.meta.title)}</title><style>
    @page{size:A4 portrait;margin:15mm}*{box-sizing:border-box}body{margin:0;background:#f3f5f7;color:#152e50;font:10.5pt/1.35 Arial,sans-serif}article{max-width:190mm;margin:10px auto;padding:8mm;background:white}header img{float:right;width:30mm}small{color:#a3142a;font-weight:bold;letter-spacing:.1em}h1{margin:4px 0;font-size:24pt}h2{font-size:13pt;border-bottom:1px solid #c9d1dc;margin:12px 0 4px}.tasks{border-collapse:collapse;width:100%;table-layout:fixed;font-size:10pt}.tasks th,.tasks td{padding:4px 6px;text-align:left;border-bottom:1px solid #dce3eb;vertical-align:top;overflow-wrap:anywhere}.tasks th{background:#edf1f6;font-weight:bold}.tasks td:last-child,.tasks th:last-child{text-align:right;font-variant-numeric:tabular-nums}.subtotal{text-align:right;font-weight:bold;margin:6px 0 2px}p{margin:3px 0;overflow-wrap:anywhere}.metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:3px;margin:8px 0}.metrics div{background:#edf1f6;padding:8px}.metrics b{display:block;font-size:17pt}ul{padding-left:18px;margin:4px 0}li{margin:3px 0;overflow-wrap:anywhere}footer{margin-top:16px;color:#506078;font-size:9pt}@media print{body{background:white}article{max-width:none;margin:0;padding:0}.metrics,.tasks th{print-color-adjust:exact}h2{break-after:avoid}thead{display:table-header-group}tr,li{break-inside:avoid}}
    </style></head><body><article><header><img alt="Alchin Long Group" src="data:image/png;base64,${algLogo}"><small>EXECUTIVE REPORT</small><h1>${title}</h1><p>${esc(subtitle)}</p><p>${esc(reportDate)}</p><p>${esc(author)}</p></header><h2>Period end status ${esc(status)}</h2><div class="metrics">${metrics.map(([l,v])=>'<div>'+esc(l)+'<b>'+esc(v)+'</b></div>').join('')}</div>${htmlSections}<footer>Alchin Long Group</footer></article></body></html>`);
}
