// BIZOMAT WHS, Release W2, stream A: the registers' foundation (docs/whs/design/design-w2.md, sections 3 F and 6.1).
//
//   GET  /c/:company/registers                     the Registers overview: counts, due, missing, references (view)
//   GET  /c/:company/safety-info?siteId=           Safety information by site, for every person in the company
//   GET  /c/:company/reviews, POST /reviews        reviews of a register record (append-only)
//   POST /c/:company/copies                        copies given of an asbestos register or plan or an emergency plan
//   POST /c/:company/label-checks                  label and sign checks
//   GET  /c/:company/qr?for=<kind>:<id>            a QR code holding the ERP address (opening it needs sign-in)
//   PUT  /c/:company/settings/registers            the register intervals (WHS managers)
//   PUT  /c/:company/warehouse-sites/:warehouseId  which site an Inventory warehouse is at (WHS managers)
//   GET, POST /c/:company/code-lists, PATCH /code-lists/:id   the company's code lists (archived, never deleted)
//
// Stub made by the W2 scaffold: every address answers 501 until stream A builds it.
import { Hono } from 'hono';
import type { AppEnv } from '../env';
import { stubRoutes } from './util';

export { REGISTER_INTERVALS } from './lists-w2';

export const registerRoutes = stubRoutes(new Hono<AppEnv>(), ['registers', 'safety-info', 'reviews', 'copies', 'label-checks', 'qr', 'settings/registers', 'warehouse-sites/:warehouseId', 'code-lists', 'code-lists/:id']);
