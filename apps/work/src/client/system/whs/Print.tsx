// BIZOMAT WHS, Release W2 (the registers; docs/whs/design/design-w2.md, section 7): the printable register pages, outside
// the ERP's frame (no rail or side menu on paper), at /erp/c/<company>/whs/print/... (SystemApp.tsx). Each stream's
// print component reads its own record; registers-common.tsx PrintLayout is the frame (Print, Back, the date printed,
// "the copy in BIZOMAT ERP is the current one", the references Not verified). Browser print only: no PDF is made on
// the server, and nothing here is public (the server answers 404 to anyone outside the company).
//
//   chemicals/:siteId            hazardous chemicals register of a site            ChemicalsPrint.tsx (stream B)
//   asbestos/:registerId         asbestos register                                 AsbestosPrint.tsx (stream C)
//   evacuation/:planId           evacuation summary (never health information)     EvacuationPrint.tsx (stream C)
//   labels/plan/:planId          the plan's QR labels                              EvacuationPrint.tsx (stream C)
//   help-to-evacuate/:siteId     confidential: wardens and health officers only    EvacuationPrint.tsx (stream C)
//   first-aid/:siteId            first aiders and kits of a site                   FirstAidPrint.tsx (stream D)
//   labels/kits?siteId=          the kits' QR labels                               FirstAidPrint.tsx (stream D)
//   talk/:talkId                 a safety talk's sign-on sheet                     TalkPrint.tsx (stream D)
import { Navigate, Route, Routes, useParams } from 'react-router-dom';
import '../../styles/maintenance.css';
import '../../styles/whs.css';
import { whsPage } from './api';
import { ChemicalsRegisterPrint } from './ChemicalsPrint';
import { AsbestosRegisterPrint } from './AsbestosPrint';
import { EvacuationSummaryPrint, HelpToEvacuatePrint, PlanLabelsPrint } from './EvacuationPrint';
import { FirstAidSitePrint, KitLabelsPrint } from './FirstAidPrint';
import { TalkSignOnPrint } from './TalkPrint';

export function WhsPrintPage() {
  const { companyId = '' } = useParams();
  return (
    <Routes>
      <Route path="chemicals/:siteId" element={<ChemicalsRegisterPrint companyId={companyId} />} />
      <Route path="asbestos/:registerId" element={<AsbestosRegisterPrint companyId={companyId} />} />
      <Route path="evacuation/:planId" element={<EvacuationSummaryPrint companyId={companyId} />} />
      <Route path="labels/plan/:planId" element={<PlanLabelsPrint companyId={companyId} />} />
      <Route path="help-to-evacuate/:siteId" element={<HelpToEvacuatePrint companyId={companyId} />} />
      <Route path="first-aid/:siteId" element={<FirstAidSitePrint companyId={companyId} />} />
      <Route path="labels/kits" element={<KitLabelsPrint companyId={companyId} />} />
      <Route path="talk/:talkId" element={<TalkSignOnPrint companyId={companyId} />} />
      <Route path="*" element={<Navigate to={whsPage(companyId)} replace />} />
    </Routes>
  );
}
