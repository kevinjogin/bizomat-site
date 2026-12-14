// Web presentation for the fixed 1440 × 900 example screens.
// Keep the source captures intact. The SVG presentation uses shared vector branding
// in the original header and footer slots, with no client-side scripts.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { WORD, B, COLORS } from '../shared/brand/glyphs.mjs';
const sharp = createRequire(import.meta.url)('sharp');
const slots = {"cad-assistant":[[84,23,174,18],[1063,27,58,9],[176,543,52,10]],
  "cad-dashboard":[[84,23,174,18],[1063,27,58,9],[107,125,55,9]],
  "cad-overview":[[1042,27,58,9],[144,23,174,18],[167,141,55,9]],
  "cad-signin":[[48,32,174,18],[1009,261,118,20],[106,854,47,9]],
  "cad-solidworks":[[84,23,174,18],[1063,27,58,9],[498,352,55,10],[224,580,56,10],[653,855,56,10],[860,855,56,10]],
  "cad-tools":[[84,23,174,18],[1063,27,58,9]],
  "crm-activities":[[16,11,99,15],[18,487,51,8],[99,710,46,9],[19,776,45,9],[60,860,45,9]],
  "crm-automations":[[16,11,99,15],[18,487,51,8],[99,710,46,9],[19,776,45,9],[60,860,45,9]],
  "crm-board":[[16,11,99,15],[18,487,51,8],[99,710,46,9],[19,776,45,9],[60,860,45,9]],
  "crm-contact":[[16,11,99,15],[18,487,51,8],[99,710,46,9],[19,776,45,9],[60,860,45,9]],
  "crm-deal":[[16,11,99,15],[18,487,51,8],[99,710,46,9],[19,776,45,9],[60,860,45,9]],
  "crm-leads":[[16,11,99,15],[18,487,51,8],[99,710,46,9],[19,776,45,9],[60,860,45,9]],
  "crm-overview":[[16,11,99,15],[18,487,51,8],[99,710,46,9],[19,776,45,9],[60,860,45,9]],
  "crm-permissions":[[16,11,99,15],[18,487,51,8],[99,710,46,9],[19,776,45,9],[60,860,45,9]],
  "crm-report":[[16,11,99,15],[18,487,51,8],[99,710,46,9],[19,776,45,9],[60,860,45,9]],
  "erp-administration":[[112,11,99,15],[192,672,50,9],[615,701,58,12],[115,739,43,8],[156,861,44,8]],
  "erp-crm":[[112,11,99,15],[115,487,50,8],[192,673,50,8],[115,739,43,8],[156,861,44,8]],
  "erp-dashboard":[[112,11,99,15],[623,113,58,12],[741,164,58,10],[192,673,50,8],[115,739,43,8],[1092,821,48,9],[156,861,44,8]],
  "erp-engineering":[[112,11,99,15],[115,736,50,8],[195,878,46,9]],
  "erp-finance":[[112,11,99,15],[115,873,50,8]],
  "erp-inventory":[[112,11,99,15],[115,698,50,8],[195,841,46,8]],
  "erp-maintenance-assets":[[112,11,99,15],[115,456,50,8],[192,673,50,8],[115,739,43,8],[156,861,44,8]],
  "erp-maintenance-inspection":[[112,11,99,15],[115,456,50,8],[192,673,50,8],[115,739,43,8],[156,861,44,8]],
  "erp-maintenance-preventive":[[112,11,99,15],[115,456,50,8],[192,672,50,9],[115,739,43,8],[156,861,44,8]],
  "erp-maintenance-reliability":[[112,11,99,15],[115,456,50,8],[192,673,50,8],[115,739,43,8],[156,861,44,8]],
  "erp-maintenance-requests":[[112,11,99,15],[115,456,50,8],[192,673,50,8],[115,739,43,8],[156,861,44,8]],
  "erp-maintenance-work-order":[[112,11,99,15],[115,456,50,8],[192,673,50,8],[115,739,43,8],[156,861,44,8]],
  "erp-maintenance":[[112,11,99,15],[115,456,50,8],[192,673,50,8],[115,739,43,8],[156,861,44,8]],
  "erp-manufacturing":[[112,11,99,15],[115,736,50,8],[195,879,46,8]],
  "erp-mrp":[[112,11,99,15],[115,736,50,8],[195,879,46,8]],
  "erp-procurement":[[112,11,99,15],[115,286,50,8],[115,739,43,8],[156,861,44,8]],
  "erp-projects":[[112,11,99,15],[195,878,46,8]],
  "erp-quality-inspection":[[112,11,99,15],[115,736,50,8],[192,879,51,8]],
  "erp-quality-ncr":[[112,11,99,15],[115,736,50,8],[195,879,46,8]],
  "erp-quality":[[112,11,99,15],[115,736,50,8],[195,879,46,8]],
  "erp-reports":[[112,11,99,15],[192,673,50,8],[115,739,43,8],[156,861,44,8]],
  "erp-sales-order":[[112,11,99,15],[115,698,50,8],[195,841,46,8]],
  "erp-shipment":[[112,11,99,15],[115,698,50,8],[195,841,46,8]],
  "erp-shop-floor":[[112,11,99,15],[115,736,50,8],[195,879,46,8]],
  "erp-supply-chain":[[112,11,99,15],[115,698,50,8],[195,841,46,8]],
  "erp-supply-reports":[[112,11,99,15],[192,673,50,8],[115,739,43,8],[156,861,44,8]],
  "erp-warehouse":[[112,11,99,15],[115,698,50,8],[195,841,46,8]],
  "erp-whs-hazard":[[112,11,99,15],[373,113,55,10],[115,354,50,8],[192,673,50,8],[115,739,43,8],[156,861,44,8]],
  "erp-whs-investigation":[[112,11,99,15],[373,113,55,10],[115,354,50,8],[192,672,50,9],[115,739,43,8],[156,861,44,8]],
  "erp-whs-notification":[[112,11,99,15],[373,113,55,10],[490,331,48,9],[115,354,50,8],[566,349,48,9],[931,349,48,9],[410,383,48,9],[192,673,50,8],[115,739,43,8],[156,861,44,8]],
  "erp-whs-risk-register":[[112,11,99,15],[373,113,55,10],[115,354,50,8],[192,672,50,9],[115,739,43,8],[156,861,44,8]],
  "erp-whs":[[112,11,99,15],[373,113,55,10],[115,354,50,8],[563,427,47,9],[192,672,51,9],[115,739,43,8],[156,861,44,8]],
  "finance-balance-sheet":[[16,11,99,15],[19,576,50,8],[99,710,46,9],[19,776,45,9],[60,860,45,9]],
  "finance-budget":[[16,11,99,15],[18,576,51,8],[99,710,46,9],[19,776,45,9],[60,860,45,9]],
  "finance-chart":[[16,11,99,15],[19,576,50,8],[99,710,46,9],[19,776,45,9],[60,860,45,9]],
  "finance-dashboard":[[16,11,99,15],[18,576,51,8],[99,710,46,9],[19,776,45,9],[60,860,45,9]],
  "finance-gst":[[16,11,99,15],[294,292,47,9],[18,576,51,8],[99,710,46,9],[19,776,45,9],[60,860,45,9]],
  "finance-invoice":[[16,11,99,15],[1096,502,48,9],[1302,502,48,9],[19,576,50,8],[99,710,46,9],[19,776,45,9],[60,860,45,9]],
  "finance-invoices":[[16,11,99,15],[18,576,51,8],[99,710,46,9],[19,776,45,9],[60,860,45,9]],
  "finance-permissions":[[16,11,99,15],[18,576,51,8],[99,710,46,9],[19,776,45,9],[60,860,45,9]],
  "finance-personal":[[16,11,99,15],[18,453,51,8],[99,710,46,9],[19,776,45,9],[60,860,45,9]],
  "finance-reconcile":[[16,11,99,15],[18,576,51,8],[99,710,46,9],[19,776,45,9],[60,860,45,9]],
  "finance-report":[[16,11,99,15],[18,576,51,8],[99,710,46,9],[19,776,45,9],[60,860,45,9]],
  "finance-start":[[20,12,119,18],[69,148,56,10],[69,739,47,9]],
  "finance-statement":[[16,11,99,15],[19,576,50,8],[99,710,46,9],[19,776,45,9],[60,860,45,9]],
  "finance-transaction-form":[[16,11,99,15],[19,576,50,8],[99,710,46,9],[19,776,45,9],[60,860,45,9]],
  "finance-transactions":[[16,11,99,15],[19,576,50,8],[99,710,46,9],[19,776,45,9],[60,860,45,9]],
  "work-dashboard":[[16,11,145,15],[96,815,51,9],[19,840,45,9]],
  "work-document":[[16,11,145,15],[99,815,46,9],[19,840,45,9]],
  "work-kanban":[[16,11,145,15],[96,815,51,9],[19,840,45,9]],
  "work-mywork":[[16,11,145,15],[96,815,51,9],[19,840,45,9]],
  "work-signin":[[549,221,193,20],[650,284,92,15],[702,619,48,9]],
  "work-table":[[16,11,145,15],[96,815,51,9],[19,840,45,9]],
  "work-timeline":[[16,11,145,15],[99,815,46,9],[19,840,45,9]]};
const dir='public/proof-of-work/product';
const svg = (w,h,body) => '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+body+'</svg>';
const word = (x,y,w,h,fill=COLORS.navy) => '<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="0 0 2048 265"><path fill="'+fill+'" fill-rule="evenodd" d="'+WORD+'"/></svg>';
const rect = (x,y,w,h,c) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'"/>';
const icon = (x,y,size) => rect(x,y,size,size,COLORS.navy)+'<svg x="'+(x+2)+'" y="'+(y+2)+'" width="'+(size-4)+'" height="'+(size-4)+'" viewBox="0 0 392.2 265"><path fill="white" fill-rule="evenodd" d="'+B.d+'"/></svg>';
for (const [name, areas] of Object.entries(slots)) {
  const base=path.join(dir,name);
  const raw=fs.readFileSync(base+'.webp');
  const {data,info}=await sharp(raw).removeAlpha().raw().toBuffer({resolveWithObject:true});
  if (info.width!==1440 || info.height!==900) throw Error('Review product preview dimensions for '+name);
  const bg=(x,y)=>'rgb('+Array.from(data.subarray((1440*y+x)*3,(1440*y+x)*3+3)).join(',')+')';
  let body='<image width="1440" height="900" xlink:href="data:image/webp;base64,'+raw.toString('base64')+'"/>';
  for(const [x,y,w,h] of areas) {
    const color=bg(x-2,y-2);
    body+=rect(x-2,y-2,w+4,h+4,color)+word(x,y-1,w,h+2);
    if((x===99||x===96||x===195||x===192) && y>600) body+=icon(x<150?18:114,y-4,17);
  }
  if(name.startsWith('erp-')) body+=icon(33,9,30);
  if(name==='cad-assistant') body+=rect(121,418,260,19,bg(121,419))+'<text x="123" y="432" font-size="13" font-family="monospace" fill="#002581">https://kevos.com/cad/mcp</text>';
  fs.writeFileSync(base+'-kevos.svg',svg(1440,900,body));
}
// Social preview uses paths so rendering does not depend on system fonts.
const card=svg(1200,630,rect(0,0,1200,630,'#071839')+rect(0,0,1200,16,COLORS.tealMark)+
  '<path d="M0 520 L520 0 H620 L0 620 Z M580 630 L1200 10 V110 L680 630 Z" fill="#102956"/>'+
  word(138,242,924,128,'white')+rect(140,416,114,8,COLORS.tealMark));
const png=await sharp(Buffer.from(card)).png().toBuffer();
for (const suffix of ['','-work','-cad','-resources']) fs.writeFileSync('public/brand/bizomat-social'+suffix+'.png',png);
fs.writeFileSync('public/brand/kevos-social.png',png);
