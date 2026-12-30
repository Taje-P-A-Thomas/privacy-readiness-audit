import { createDb } from '@pillar/core/db';
import { OWNED } from './owned.js';
import { CONTROLS, score, answered, gaps } from './controls';

const SCHEMA = `
CREATE TABLE IF NOT EXISTS dpa_orgs (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES dpa_users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sector TEXT NOT NULL DEFAULT '',
  serves_eu BOOLEAN NOT NULL DEFAULT FALSE,
  contact TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS dpa_assessments (
  id SERIAL PRIMARY KEY,
  user_id INT NOT NULL REFERENCES dpa_users(id) ON DELETE CASCADE,
  org_id INT NOT NULL REFERENCES dpa_orgs(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('in_progress','complete')),
  answers JSONB NOT NULL DEFAULT '{}',
  notes JSONB NOT NULL DEFAULT '{}',
  dpa_score REAL, gdpr_score REAL,
  answered INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS dpa_assessments_user_idx ON dpa_assessments(user_id);
CREATE TABLE IF NOT EXISTS dpa_snapshots (
  id SERIAL PRIMARY KEY,
  assessment_id INT NOT NULL REFERENCES dpa_assessments(id) ON DELETE CASCADE,
  dpa REAL, gdpr REAL, answered INT NOT NULL,
  taken_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS dpa_snapshots_a_idx ON dpa_snapshots(assessment_id, taken_at);
CREATE TABLE IF NOT EXISTS dpa_actions (
  id SERIAL PRIMARY KEY,
  assessment_id INT NOT NULL REFERENCES dpa_assessments(id) ON DELETE CASCADE,
  control_id INT NOT NULL,
  owner TEXT NOT NULL DEFAULT '',
  due_date DATE,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_progress','done')),
  note TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (assessment_id, control_id)
);
`;

/** @param {import('./types.js').Answer[]} arr @returns {import('./types.js').Answers} */
const toObj = (arr) => Object.fromEntries(arr.map((v, i) => [i, v]).filter(([, v]) => v != null));
/** @type {{ name: string, sector: string, eu: boolean, contact: string, now: (number | 'na')[], then: (number | 'na')[] | null, owners: string[] }[]} */
const SAMPLES = [
  {
    name: 'Blue Mahoe Pay',
    sector: 'Fintech',
    eu: true,
    contact: 'privacy@bluemahoe.example',
    now: [1, 0.5, 0.5, 0, 0, 1, 1, 1, 0.5, 0.5, 0, 1, 1, 1, 0.5, 0.5, 0, 0.5, 1, 1, 0.5, 0, 0.5],
    then: [0.5, 0, 0, 0, 0, 0.5, 0.5, 0.5, 0.5, 0, 0, 0.5, 1, 0.5, 0, 0, 0, 0, 0.5, 0.5, 0, 0, 0],
    owners: ['Kerry-Ann (Compliance)', 'Devon (CTO)', 'Shelly (Ops)'],
  },
  {
    name: 'Liguanea Family Clinic',
    sector: 'Healthcare',
    eu: false,
    contact: 'admin@liguaneaclinic.example',
    now: [
      0.5,
      0,
      0,
      0,
      'na',
      0.5,
      0.5,
      0,
      0.5,
      0,
      0,
      'na',
      0.5,
      0.5,
      0,
      0,
      0.5,
      'na',
      0.5,
      0,
      1,
      0.5,
      0,
    ],
    then: [0, 0, 0, 0, 'na', 0, 0.5, 0, 0, 0, 0, 'na', 0.5, 0, 0, 0, 0, 'na', 0.5, 0, 0.5, 0, 0],
    owners: ['Dr. Morgan', 'Practice manager', 'IT contractor'],
  },
  {
    name: 'Island Threads',
    sector: 'E-commerce',
    eu: true,
    contact: 'hello@islandthreads.example',
    now: [1, 0.5, 0, 0, 0, 0.5, 1, 1, 0, 0.5, 0.5, 1, 1, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0.5, 0.5],
    then: null,
    owners: ['Founder', 'Web developer'],
  },
];

/** @type {import('@pillar/core/db').SeedUser} */
export async function seedUser(c, uid) {
  const day = 864e5,
    now = Date.now();
  for (const s of SAMPLES) {
    const o = await c.query(
      'INSERT INTO dpa_orgs (user_id, name, sector, serves_eu, contact, created_at) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id',
      [uid, s.name, s.sector, s.eu, s.contact, new Date(now - 120 * day)],
    );
    const orgId = o.rows[0].id;
    const ans = toObj(s.now);
    const created = new Date(now - (s.then ? 95 : 12) * day);
    const a = await c.query(
      `INSERT INTO dpa_assessments (user_id, org_id, title, status, answers, notes, dpa_score, gdpr_score, answered, created_at, updated_at)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING id`,
      [
        uid,
        orgId,
        s.then ? '2026 readiness review' : 'Initial privacy check',
        s.name === 'Liguanea Family Clinic' ? 'complete' : 'in_progress',
        ans,
        {
          0: 'Registration certificate filed in the shared drive.',
          14: 'Draft runbook exists but has not been tested.',
        },
        score(ans, 'dpa'),
        s.eu ? score(ans, 'gdpr') : null,
        answered(ans),
        created,
        new Date(now - 2 * day),
      ],
    );
    const aid = a.rows[0].id;
    // Score history: interpolate from the earlier answers to today's.
    const steps = s.then ? 6 : 2;
    for (let k = 0; k <= steps; k++) {
      const mix = toObj(
        s.now.map((v, i) => {
          const t = s.then ? s.then[i] : k === 0 ? null : v;
          if (v === 'na' || t === 'na') return v;
          if (t == null) return k / steps > i / 23 ? v : null;
          return Math.round((Number(t) + (Number(v) - Number(t)) * (k / steps)) * 2) / 2;
        }),
      );
      await c.query(
        'INSERT INTO dpa_snapshots (assessment_id, dpa, gdpr, answered, taken_at) VALUES ($1,$2,$3,$4,$5)',
        [
          aid,
          score(mix, 'dpa'),
          s.eu ? score(mix, 'gdpr') : null,
          answered(mix),
          new Date(created.getTime() + (now - 2 * day - created.getTime()) * (k / steps)),
        ],
      );
    }
    const g = gaps(ans, s.eu).slice(0, 5);
    for (const [i, ctl] of g.entries()) {
      const due = new Date(now + (i * 9 - 6) * day);
      await c.query(
        'INSERT INTO dpa_actions (assessment_id, control_id, owner, due_date, status, note) VALUES ($1,$2,$3,$4,$5,$6)',
        [
          aid,
          ctl.id,
          s.owners[i % s.owners.length],
          due.toISOString().slice(0, 10),
          i === 0 ? 'in_progress' : i === 3 ? 'done' : 'open',
          ctl.fix,
        ],
      );
    }
  }
}

export const db = createDb({
  app: 'dpa-audit',
  prefix: 'dpa_',
  schema: SCHEMA,
  seedUser,
  owned: OWNED,
});

// Saves answers/notes/title/status and records a score snapshot when the score moves.
/**
 * @param {number} userId
 * @param {number} id
 * @param {{ answers?: Record<string, unknown>, notes?: Record<string, string>, title?: unknown, status?: string }} patch
 */
export async function saveAssessment(userId, id, patch) {
  return db.tx(async (c) => {
    const cur = (
      await c.query(
        `SELECT a.*, o.serves_eu FROM dpa_assessments a JOIN dpa_orgs o ON o.id = a.org_id WHERE a.id = $1 AND a.user_id = $2 FOR UPDATE`,
        [id, userId],
      )
    ).rows[0];
    if (!cur) return null;
    const answers = patch.answers ?? cur.answers;
    const notes = patch.notes ?? cur.notes;
    for (const k of Object.keys(answers)) {
      const v = answers[k];
      if (
        !CONTROLS[/** @type {number} */ (/** @type {unknown} */ (k))] ||
        ![0, 0.5, 1, 'na', null].includes(v)
      )
        delete answers[k];
    }
    const d = score(answers, 'dpa'),
      g = cur.serves_eu ? score(answers, 'gdpr') : null,
      n = answered(answers);
    const title = patch.title != null ? String(patch.title).slice(0, 120) || cur.title : cur.title;
    const status = ['in_progress', 'complete'].includes(/** @type {string} */ (patch.status))
      ? patch.status
      : cur.status;
    const r = (
      await c.query(
        `UPDATE dpa_assessments SET answers=$1, notes=$2, title=$3, status=$4, dpa_score=$5, gdpr_score=$6, answered=$7, updated_at=now() WHERE id=$8 RETURNING *`,
        [answers, notes, title, status, d, g, n, id],
      )
    ).rows[0];
    const last = (
      await c.query(
        'SELECT dpa, gdpr, answered, taken_at FROM dpa_snapshots WHERE assessment_id=$1 ORDER BY taken_at DESC LIMIT 1',
        [id],
      )
    ).rows[0];
    const moved =
      !last ||
      Math.abs((last.dpa ?? -1) - (d ?? -1)) > 0.004 ||
      Math.abs((last.gdpr ?? -1) - (g ?? -1)) > 0.004 ||
      last.answered !== n;
    if (moved) {
      // Collapse rapid edits: replace the latest snapshot if it is under 10 minutes old.
      if (last && Date.now() - new Date(last.taken_at).getTime() < 10 * 60e3)
        await c.query(
          'DELETE FROM dpa_snapshots WHERE id = (SELECT id FROM dpa_snapshots WHERE assessment_id=$1 ORDER BY taken_at DESC LIMIT 1)',
          [id],
        );
      await c.query(
        'INSERT INTO dpa_snapshots (assessment_id, dpa, gdpr, answered) VALUES ($1,$2,$3,$4)',
        [id, d, g, n],
      );
    }
    return r;
  });
}
