import type { Guide } from '../types.ts';

// BIZOMAT research surveys for signed-in people (docs/intelligence/README.md): the participant's page
// apps/work/src/client/system/marketplace/Surveys.tsx (Choose, Why we ask, How answers are used, How long they are kept,
// Send my answers, Withdraw my answers) and its rules in apps/work/src/worker/intelligence/participant.ts and
// retention.ts. Behind the switch intelligence_enabled, off, so the guide says In development.
const guide: Guide = {
  id: 'research-surveys',
  section: 'getting-started',
  title: 'Research surveys',
  short: 'Surveys',
  status: 'in-development',
  what: 'Research surveys are voluntary questionnaires from BIZOMAT about industry, for example typical lead times. You choose whether to answer, with your consent; results are published only as totals of a minimum group size, and your answers are deleted when the survey’s stated period ends.',
  purpose: [
    'Take part in BIZOMAT’s industry research, if you want to.',
    'See why each question is asked, how the answers are used and how long they are kept, before you answer.',
    'Withdraw your answers at any time.',
  ],
  who: ['Anyone signed in to BIZOMAT ERP. Taking part is never a condition of using BIZOMAT.'],
  access: {
    path: ['BIZOMAT ERP', 'Research surveys'],
    href: 'https://bizomat.ai/erp/surveys',
    label: 'Open Research surveys',
    note: 'Surveys appear there once BIZOMAT opens one.',
  },
  tutorials: [
    {
      id: 'answer-a-survey',
      title: 'Answer a survey, or withdraw your answers',
      outcome: 'Your answers are recorded with your consent, or deleted again.',
      steps: [
        { title: 'Choose a survey', body: 'Open Research surveys and choose a survey.', where: 'Choose' },
        { title: 'Read before you answer', body: 'Read why each question is asked, how the answers are used and how long they are kept: a number of days after the survey closes, after which every answer is deleted.', where: 'How long they are kept' },
        { title: 'Answer with consent', body: 'Answer the questions, tick the consent, and choose Send my answers. A separate question asks whether you want to hear about other research; it is optional.', where: 'Send my answers' },
        { title: 'Withdraw', body: 'To take your answers back, choose Withdraw my answers. They are deleted; the record that you consented and withdrew is kept.', where: 'Withdraw my answers' },
      ],
    },
  ],
  faqs: [
    { q: 'Do I have to answer?', a: 'No. Surveys are voluntary and never a condition of using BIZOMAT.' },
    { q: 'Is my business named in the results?', a: 'No. Results are published only as totals of at least the survey’s minimum group size, smaller groups are not shown, and free-text answers are never published.' },
    { q: 'Does BIZOMAT use my ERP data for research?', a: 'No. Research uses public datasets and the answers people give in surveys. It never reads your company’s ERP, Finance, CRM, Maintenance or WHS records.' },
    { q: 'How long are my answers kept?', a: 'Each survey states a number of days after it closes. When that time has passed, BIZOMAT deletes every response and its answers. The record of consent is kept, without the answers.' },
  ],
  related: ['marketplace', 'account-and-sign-in', 'data-management'],
  notYet: [{ text: 'Surveys open once BIZOMAT switches research on (intelligence_enabled); the public research pages once they are published (intelligence_public).', status: 'in-development' }],
  keywords: ['survey', 'questionnaire', 'research', 'consent', 'withdraw', 'industry insights'],
  sources: ['apps/work/src/client/system/marketplace/Surveys.tsx', 'apps/work/src/worker/intelligence/participant.ts', 'apps/work/src/worker/intelligence/retention.ts', 'docs/intelligence/README.md'],
  updated: '2026-11-26',
};

export default guide;
