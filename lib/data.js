// Server-side reads shared by pages and API routes. Every query is scoped to the user.
import { db } from './db';

/** @typedef {import('./types.js').Org} Org */
/** @typedef {import('./types.js').AssessmentRow} AssessmentRow */
/** @typedef {import('./types.js').ActionRow} ActionRow */

/** @param {number} uid @returns {Promise<Org[]>} */
export const listOrgs = (uid) =>
  db.q(
    `SELECT o.*, (SELECT count(*)::int FROM dpa_assessments a WHERE a.org_id = o.id) AS n_assess
  FROM dpa_orgs o WHERE o.user_id = $1 ORDER BY o.name`,
    [uid],
  );

/** @param {number} uid @returns {Promise<AssessmentRow[]>} */
export const listAssessments = (uid) =>
  db.q(
    `SELECT a.id, a.title, a.status, a.dpa_score, a.gdpr_score, a.answered, a.created_at, a.updated_at,
  o.id AS org_id, o.name AS org_name, o.serves_eu,
  (SELECT count(*)::int FROM dpa_actions x WHERE x.assessment_id = a.id AND x.status <> 'done') AS open_actions
  FROM dpa_assessments a JOIN dpa_orgs o ON o.id = a.org_id WHERE a.user_id = $1 ORDER BY a.updated_at DESC`,
    [uid],
  );

/**
 * @param {number} uid
 * @param {number} id
 * @returns {Promise<import('./types.js').Assessment | null>}
 */
export async function getAssessment(uid, id) {
  const a = await db.one(
    `SELECT a.*, o.name AS org_name, o.serves_eu, o.sector FROM dpa_assessments a JOIN dpa_orgs o ON o.id = a.org_id
    WHERE a.id = $1 AND a.user_id = $2`,
    [id, uid],
  );
  if (!a) return null;
  const [snapshots, actions] = await Promise.all([
    db.q(
      'SELECT dpa, gdpr, answered, taken_at FROM dpa_snapshots WHERE assessment_id = $1 ORDER BY taken_at',
      [id],
    ),
    db.q(
      "SELECT id, control_id, owner, to_char(due_date, 'YYYY-MM-DD') AS due_date, status, note, updated_at FROM dpa_actions WHERE assessment_id = $1 ORDER BY due_date NULLS LAST, id",
      [id],
    ),
  ]);
  return { ...a, snapshots, actions };
}

/** @param {number} uid @returns {Promise<ActionRow[]>} */
export const listActions = (uid) =>
  db.q(
    `SELECT x.id, x.control_id, x.owner, to_char(x.due_date, 'YYYY-MM-DD') AS due_date, x.status, x.note, x.updated_at,
  a.id AS assessment_id, a.title AS assessment_title, o.name AS org_name
  FROM dpa_actions x JOIN dpa_assessments a ON a.id = x.assessment_id JOIN dpa_orgs o ON o.id = a.org_id
  WHERE a.user_id = $1 ORDER BY (x.status = 'done'), x.due_date NULLS LAST, x.id`,
    [uid],
  );

// Plain JSON for client components (dates as ISO strings).
/** @template T @param {T} v @returns {T} */
export const plain = (v) => JSON.parse(JSON.stringify(v));
