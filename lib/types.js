// Shapes of the records this app reads and sends (type checking only; nothing here runs).
// Dates arrive in the browser as ISO strings, because pages pass records through plain().

/** One answer to a control: 1 yes, 0.5 partly, 0 no, 'na' not applicable, null not answered yet. */
/** @typedef {number | 'na' | null} Answer */
/** Answers by control id. */
/** @typedef {Record<number, Answer>} Answers */

/**
 * @typedef {object} Org
 * @property {number} id
 * @property {string} name
 * @property {string} sector
 * @property {boolean} serves_eu
 * @property {string} contact
 * @property {string} created_at
 * @property {number} n_assess how many assessments it has
 */

/**
 * A row in the assessments list.
 * @typedef {object} AssessmentRow
 * @property {number} id
 * @property {string} title
 * @property {'in_progress' | 'complete'} status
 * @property {number | null} dpa_score
 * @property {number | null} gdpr_score
 * @property {number} answered
 * @property {string} created_at
 * @property {string} updated_at
 * @property {number} org_id
 * @property {string} org_name
 * @property {boolean} serves_eu
 * @property {number} open_actions
 */

/** @typedef {{ dpa: number | null, gdpr: number | null, answered: number, taken_at: string }} Snapshot */

/** @typedef {'open' | 'in_progress' | 'done'} ActionStatus */
/**
 * A remediation item for one control.
 * @typedef {object} Action
 * @property {number} id
 * @property {number} control_id
 * @property {string} owner
 * @property {string | null} due_date YYYY-MM-DD
 * @property {ActionStatus} status
 * @property {string} note
 * @property {string} updated_at
 */
/**
 * A remediation item in the list across assessments.
 * @typedef {Action & { assessment_id: number, assessment_title: string, org_name: string }} ActionRow
 */
/** A remediation item being set up in the "Track this gap" dialog. */
/** @typedef {{ control_id: number, owner: string, due_date: string, note: string, status?: ActionStatus }} ActionDraft */

/**
 * One assessment with its organisation, score history and remediation items.
 * @typedef {object} Assessment
 * @property {number} id
 * @property {number} org_id
 * @property {string} title
 * @property {'in_progress' | 'complete'} status
 * @property {Answers} answers
 * @property {Record<number, string>} notes
 * @property {number | null} dpa_score
 * @property {number | null} gdpr_score
 * @property {number} answered
 * @property {string} created_at
 * @property {string} updated_at
 * @property {string} org_name
 * @property {boolean} serves_eu
 * @property {string} sector
 * @property {Snapshot[]} snapshots
 * @property {Action[]} actions
 */

export {};
