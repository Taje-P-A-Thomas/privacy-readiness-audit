export const APP = {
  id: 'dpa-audit',
  name: 'Privacy Readiness Audit',
  icon: '🛡️',
  tagline: 'Jamaica DPA 2020 & EU GDPR',
  headline: 'Know exactly where your organisation stands on data protection.',
  lede: 'Run readiness assessments against Jamaica’s Data Protection Act 2020 and the EU GDPR, track every gap to an owner and a date, and watch your score improve over time.',
  features: [
    '23 controls mapped to the DPA 2020 standards and GDPR articles',
    'Live scoring with a ranked list of gaps',
    'Remediation tracker with owners, due dates and status',
    'Score history for every assessment',
    'CSV export and printable reports',
  ],
  brand: '#0e7490',
  brand2: '#155e75',
  soft: '#e6f6f9',
  disclaimer:
    'Educational self-assessment tool. Not legal advice and not a certification of compliance.',
  nav: [
    { href: '/', label: 'Dashboard' },
    { href: '/assessments', label: 'Assessments' },
    { href: '/remediation', label: 'Remediation' },
    { href: '/organisations', label: 'Organisations' },
  ],
};
