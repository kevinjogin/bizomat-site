// BIZOMAT WHS, Release W2, stream B: CSV import of the hazardous chemicals register (docs/whs/design/design-w2.md, 6.2):
// POST /c/:company/chemicals/import, at most 1,000 rows, a dry run with each row's result and a token, then the apply
// once (once-only key chem-import:<hash>); references by product number or SKU, site code, warehouse and location code;
// never creates products, sites or locations.
//
// Stub made by the W2 scaffold: answers 501 until stream B builds it. Mounted before chemicalRoutes.
import { Hono } from 'hono';
import type { AppEnv } from '../env';
import { stubRoutes } from './util';

export const chemicalImportRoutes = stubRoutes(new Hono<AppEnv>(), ['chemicals/import']);
