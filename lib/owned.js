// The tables that hold each account's own records: used for "Download my data" and the
// owner view's record counts (see @pillar/core/account and @pillar/core/admin).
/** @type {import('@pillar/core/db').OwnedTable[]} */
export const OWNED = [
  { key: 'orgs', label: 'Organisations', table: 'dpa_orgs' },
  { key: 'assessments', label: 'Assessments', table: 'dpa_assessments' },
  {
    key: 'snapshots',
    label: 'Score history',
    table: 'dpa_snapshots',
    via: { column: 'assessment_id', parent: 'dpa_assessments' },
  },
  {
    key: 'actions',
    label: 'Remediation actions',
    table: 'dpa_actions',
    via: { column: 'assessment_id', parent: 'dpa_assessments' },
  },
];
