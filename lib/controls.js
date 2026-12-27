// Control catalogue shared by server and browser.
export const CATS = [
  'Governance & accountability',
  'Lawful processing & transparency',
  'Data subject rights',
  'Security & breach response',
  'Retention & transfers',
  'Cloud storage governance',
];
/**
 * @typedef {{ id: number, cat: string, q: string, dpa: string, gdpr: string, w: number,
 *   fix: string, scope: string }} Control
 */
/** @type {Control[]} */
export const CONTROLS =
  /** @type {[string, string, string, string, number, string, string][]} cat, q, dpa, gdpr, w, fix, scope */ ([
    [
      'Governance & accountability',
      'Registered as a data controller with the Information Commissioner',
      'Registration with the Information Commissioner',
      'No direct equivalent (see Art. 30 records)',
      3,
      'Complete controller registration and diarise the renewal.',
      'dpa',
    ],
    [
      'Governance & accountability',
      'A Data Protection Officer is appointed, trained and reachable',
      'Data Protection Officer duty',
      'Art. 37–39',
      3,
      'Appoint a DPO (internal or outsourced) and publish their contact details.',
      'both',
    ],
    [
      'Governance & accountability',
      'A record of processing activities is kept up to date',
      'Accountability for all eight standards',
      'Art. 30',
      2,
      'Build a processing register: purpose, data, recipients, retention, safeguards.',
      'both',
    ],
    [
      'Governance & accountability',
      'Impact assessments are run before high-risk processing',
      'Data protection impact assessment',
      'Art. 35',
      2,
      'Adopt a DPIA template and make it a launch gate for new systems.',
      'both',
    ],
    [
      'Governance & accountability',
      'An EU representative is named where the business has no EU office',
      'Not required',
      'Art. 27',
      1,
      'Appoint an EU representative if you target EU residents.',
      'gdpr',
    ],
    [
      'Lawful processing & transparency',
      'A lawful basis is documented for every purpose',
      'Standard 1: fair and lawful processing',
      'Art. 6',
      3,
      'Map each purpose to a lawful basis and record it in the register.',
      'both',
    ],
    [
      'Lawful processing & transparency',
      'Consent is specific, recorded and easy to withdraw',
      'Standard 1 and consent conditions',
      'Art. 7',
      2,
      'Log consent with time, wording and channel; add a one-click withdrawal.',
      'both',
    ],
    [
      'Lawful processing & transparency',
      'A clear privacy notice is given when data is collected',
      'Standard 1: transparency to the data subject',
      'Art. 13–14',
      2,
      'Publish a plain-language notice and link it on every form.',
      'both',
    ],
    [
      'Lawful processing & transparency',
      'Only the data needed for the stated purpose is collected',
      'Standards 2–3: purpose limitation and adequacy',
      'Art. 5(1)(b)–(c)',
      2,
      'Review each form and drop fields with no stated purpose.',
      'both',
    ],
    [
      'Data subject rights',
      'Access requests are logged and answered within the legal deadline',
      'Standard 6: rights of data subjects',
      'Art. 12, 15',
      3,
      'Set up a request inbox, identity check and deadline tracker.',
      'both',
    ],
    [
      'Data subject rights',
      'Rectification and erasure requests have a working process',
      'Standards 4 and 6',
      'Art. 16–17',
      2,
      'Document how records are corrected or deleted across every system.',
      'both',
    ],
    [
      'Data subject rights',
      'Objections to direct marketing are honoured promptly',
      'Right to prevent direct marketing',
      'Art. 21',
      2,
      'Keep a suppression list synced to every marketing tool.',
      'both',
    ],
    [
      'Security & breach response',
      'Personal data is encrypted at rest and in transit',
      'Standard 7: technical and organisational measures',
      'Art. 32',
      3,
      'Turn on storage encryption and enforce TLS on every endpoint.',
      'both',
    ],
    [
      'Security & breach response',
      'Access uses MFA and least-privilege roles',
      'Standard 7',
      'Art. 32',
      3,
      'Enforce MFA and review role assignments every quarter.',
      'both',
    ],
    [
      'Security & breach response',
      'A breach plan covers regulator notice within 72 hours',
      'Breach notification to the Information Commissioner',
      'Art. 33–34',
      3,
      'Write a breach runbook with owners, templates and a 72-hour clock.',
      'both',
    ],
    [
      'Security & breach response',
      'Vendor and processor contracts carry data protection terms',
      'Standard 7: processors acting on your behalf',
      'Art. 28',
      2,
      'Add a data processing addendum to every vendor contract.',
      'both',
    ],
    [
      'Retention & transfers',
      'A retention schedule exists and old data is securely destroyed',
      'Standard 5: not kept longer than necessary',
      'Art. 5(1)(e)',
      2,
      'Set retention periods per record type and automate deletion.',
      'both',
    ],
    [
      'Retention & transfers',
      'Data sent outside Jamaica or the EU has adequate safeguards',
      'Standard 8: transfers outside Jamaica',
      'Art. 44–49',
      3,
      'List every overseas transfer and attach a safeguard (adequacy or contract clauses).',
      'both',
    ],
    [
      'Retention & transfers',
      'Records are reviewed so they stay accurate',
      'Standard 4: accurate and up to date',
      'Art. 5(1)(d)',
      1,
      'Schedule periodic data quality checks on key records.',
      'both',
    ],
    [
      'Cloud storage governance',
      'Cloud regions holding personal data are documented',
      'Standard 8',
      'Art. 44',
      2,
      'Tag every bucket and database with its region and data class.',
      'both',
    ],
    [
      'Cloud storage governance',
      'No storage bucket is publicly exposed; settings are scanned',
      'Standard 7',
      'Art. 25, 32',
      3,
      'Block public access by default and run a weekly configuration scan.',
      'both',
    ],
    [
      'Cloud storage governance',
      'Backups are encrypted and restores are tested',
      'Standard 7',
      'Art. 32(1)(c)',
      2,
      'Encrypt backups and test a full restore every quarter.',
      'both',
    ],
    [
      'Cloud storage governance',
      'Admin console activity is logged and access reviewed',
      'Standard 7 and accountability',
      'Art. 5(2), 32',
      2,
      'Turn on audit logging and review admin access monthly.',
      'both',
    ],
  ]).map((r, i) => ({
    id: i,
    cat: r[0],
    q: r[1],
    dpa: r[2],
    gdpr: r[3],
    w: r[4],
    fix: r[5],
    scope: r[6],
  }));

/** @typedef {import('./types.js').Answers} Answers */
/** Answer labels, keyed by the answer as text ('1', '0.5', '0', 'na'). */
/** @type {Record<string, string>} */
export const LABEL = { 1: 'Yes', 0.5: 'Partly', 0: 'No', na: 'N/A' };
/** @typedef {'dpa' | 'gdpr'} Framework */
/** @param {Control} c @param {Framework} fw */
const applies = (c, fw) => c.scope === 'both' || c.scope === fw;
/**
 * Weighted score from 0 to 1 over the answered controls, or null when none are answered.
 * @param {Answers | null | undefined} answers
 * @param {Framework} fw
 * @param {(c: Control) => boolean} [filter]
 * @returns {number | null}
 */
export function score(answers, fw, filter) {
  let n = 0,
    d = 0;
  for (const c of CONTROLS) {
    if (!applies(c, fw) || (filter && !filter(c))) continue;
    const v = answers?.[c.id];
    if (v == null || v === 'na') continue;
    n += c.w * /** @type {number} */ (v);
    d += c.w;
  }
  return d ? n / d : null;
}
/** @param {Answers | null | undefined} a */
export const answered = (a) => CONTROLS.filter((c) => a?.[c.id] != null).length;
/**
 * Controls answered below Yes, worst first.
 * @param {Answers} answers
 * @param {boolean} eu whether GDPR controls count
 * @returns {Control[]}
 */
export function gaps(answers, eu) {
  return CONTROLS.filter((c) => {
    const v = answers?.[c.id];
    return v != null && v !== 'na' && v < 1 && (eu || c.scope !== 'gdpr');
  }).sort(
    (a, b) =>
      b.w * (1 - /** @type {number} */ (answers[b.id])) -
      a.w * (1 - /** @type {number} */ (answers[a.id])),
  );
}
/** @param {number | null | undefined} v */
export const band = (v) =>
  v == null
    ? 'Not started'
    : v >= 0.85
      ? 'Strong'
      : v >= 0.65
        ? 'Developing'
        : v >= 0.4
          ? 'At risk'
          : 'Critical gaps';
/** @param {number | null | undefined} v */
export const tone = (v) => (v == null ? '' : v >= 0.8 ? 'ok' : v >= 0.5 ? 'warn' : 'bad');
/** @param {number | null | undefined} v */
export const pct = (v) => (v == null ? '–' : Math.round(v * 100) + '%');
