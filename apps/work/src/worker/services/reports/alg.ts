import { Document, HeadingLevel, ImageRun, Packer, Paragraph } from 'docx';
import type { ReportData } from './build';
import { algLogo } from './alg-logo';
import { esc } from './html';
import { Writer } from './pdf';
import { renderReportXlsx, renderTasksCsv } from './xlsx';

type Section = { heading: string; lines: string[] };

function executiveSections(r: ReportData): Section[] {
  const { overview: o, summary: s } = r;
  const sections: Section[] = [
    { heading: 'Project position at period end', lines: [
      o.hasStatusColumn && o.total ? s.status.label + ' · ' + s.status.rule : 'Insufficient recorded status data for an assessment.',
      o.total + ' tasks in scope at period end. ' + o.completed + ' completed, ' + o.inProgress + ' in progress, ' + o.blocked + ' blocked and ' + o.overdue + ' overdue.',
      ...s.developments,
    ] },
    { heading: 'Management commentary', lines: [s.commentary.summary || 'No commentary supplied.'] },
    { heading: 'Decisions for the executive team', lines: [s.commentary.decisions || 'No executive decision requested.'] },
    { heading: 'Delivery highlights', lines: s.achievements.slice(0, 5) },
    { heading: 'Risks and issues', lines: [...r.risks.recorded, ...r.risks.derived].slice(0, 5).map(x => x.kind + ' · ' + x.task + (x.owners.length ? ' — ' + x.owners.join(', ') : '')) },
    { heading: 'Next period priorities', lines: [s.commentary.nextPriorities || '', ...r.next.planned.slice(0, 5).map(x => x.name + (x.due ? ' · due ' + x.due : ''))].filter(Boolean) },
  ];
  if (r.finance) sections.push({ heading: 'Financial position', lines: r.finance.columns.filter(x => x.count).map(x => x.title + ' · ' + x.total.display) });
  if (r.history.notes.length) sections.push({ heading: 'Data notes', lines: r.history.notes });
  return sections.map(s => ({ ...s, lines: s.lines.length ? s.lines : ['None recorded.'] }));
}

export async function executiveExport(r: ReportData, format: 'html' | 'docx' | 'pdf' | 'xlsx' | 'csv'): Promise<Uint8Array> {
  const title = 'Operation Excellence — Executive Report';
  const subtitle = r.meta.projectName + ' | ' + r.meta.period.label;
  const audience = 'Alchin Long Group · CEO and Executive Team';
  const prepared = 'Prepared by ' + r.meta.generatedBy + ' · Confidential';
  r.meta.organisation = 'Alchin Long Group';
  r.meta.title = title;
  r.meta.typeLabel = title;
  if (format === 'xlsx') return renderReportXlsx(r);
  if (format === 'csv') return new TextEncoder().encode(renderTasksCsv(r));
  const sections = executiveSections(r);
  const logo = Uint8Array.from(atob(algLogo), c => c.charCodeAt(0));
  if (format === 'docx') {
    const children = [
      new Paragraph({ children: [new ImageRun({ type: 'png', data: logo, transformation: { width: 180, height: 70 } })] }),
      new Paragraph({ text: title, heading: HeadingLevel.TITLE }),
      ...[audience, subtitle, prepared].map(text => new Paragraph(text)),
    ];
    for (const s of sections) {
      children.push(new Paragraph({ text: s.heading, heading: HeadingLevel.HEADING_2 }), ...s.lines.flatMap(line => line.split(/\r?\n/).map(text => new Paragraph(text))));
    }
    return new Uint8Array(await Packer.toArrayBuffer(new Document({ title, creator: r.meta.generatedBy, sections: [{ children }] })));
  }
  if (format === 'pdf') {
    const w = await Writer.create();
    w.newPage();
    const img = await w.doc.embedPng(logo);
    w.page.drawImage(img, { x: 46, y: w.y - 49, width: 126, height: 49 });
    w.y -= 65;
    w.doc.setTitle(title);
    w.text(title, { size: 22, bold: true });
    for (const line of [audience, subtitle, prepared]) w.text(line);
    for (const s of sections) { w.h2(s.heading); for (const line of s.lines) w.text(line); }
    return w.doc.save();
  }
  return new TextEncoder().encode(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${esc(title)}</title><style>
    @page{size:A4;margin:18mm}body{max-width:760px;margin:2em auto;padding:0 1em;font:11pt/1.45 Arial,sans-serif;color:#152e50}h1{font-size:22pt}h2{font-size:14pt;border-bottom:1px solid #ccd1d7;break-after:avoid}p{margin:.3em 0;white-space:pre-wrap;overflow-wrap:anywhere}
    </style></head><body><img alt="Alchin Long Group" width="180" src="data:image/png;base64,${algLogo}"><h1>${esc(title)}</h1>
    ${[audience,subtitle,prepared].map(x => '<p>' + esc(x) + '</p>').join('')}
    ${sections.map(s => '<h2>' + esc(s.heading) + '</h2>' + s.lines.map(x => '<p>' + esc(x) + '</p>').join('')).join('')}</body></html>`);
}
