// Budget versions and their approval (batch B2; docs/finance/budget-versions.md). A budget's amounts stay editable as
// its working copy; a version is a snapshot of them that never changes. A version is drafted, submitted, and approved
// or rejected by someone who neither made nor submitted it; approving one supersedes the version approved before. The
// budget against actual report can use the working copy, the approved version or any version.

export const VERSION_STATUSES = ['draft', 'submitted', 'approved', 'rejected', 'superseded'] as const;
export type VersionStatus = (typeof VERSION_STATUSES)[number];

export const VERSION_STATUS_LABELS: Record<VersionStatus, string> = {
  draft: 'Draft',
  submitted: 'Awaiting approval',
  approved: 'Approved',
  rejected: 'Rejected',
  superseded: 'Superseded',
};

export type VersionAction = 'submit' | 'withdraw' | 'approve' | 'reject' | 'delete';

export interface VersionState {
  status: VersionStatus;
  createdBy: string | null;
  submittedBy: string | null;
}

/** Why `userId` may not take `action` on a version, or null. Permission to manage budgets is checked separately. */
export function versionRefusal(action: VersionAction, v: VersionState, userId: string): string | null {
  switch (action) {
    case 'submit':
      return v.status === 'draft' ? null : 'Only a draft version can be submitted.';
    case 'withdraw':
      if (v.status !== 'submitted') return 'Only a version awaiting approval can be withdrawn.';
      return v.submittedBy === userId ? null : 'Only the person who submitted it can withdraw it.';
    case 'approve':
    case 'reject':
      if (v.status !== 'submitted') return 'Only a version awaiting approval can be approved or rejected.';
      if (v.createdBy === userId || v.submittedBy === userId) return 'You made or submitted this version, so someone else must approve or reject it.';
      return null;
    case 'delete':
      return v.status === 'draft' || v.status === 'rejected' ? null : 'Only a draft or rejected version can be deleted; approved and submitted versions are kept.';
  }
}

export interface AmountLine {
  accountId: string;
  month: string;
  amount: number;
}

/** Totals of each account over the months given (all months when none). */
export function totalsByAccount(lines: AmountLine[], months?: string[]): Map<string, number> {
  const keep = months ? new Set(months) : null;
  const out = new Map<string, number>();
  for (const l of lines) if (!keep || keep.has(l.month)) out.set(l.accountId, (out.get(l.accountId) ?? 0) + l.amount);
  return out;
}

export interface CompareRow {
  accountId: string;
  a: number;
  b: number;
  /** b minus a */
  change: number;
}

/** Each account's total in two sets of amounts, and the change from the first to the second. */
export function compareAmounts(a: AmountLine[], b: AmountLine[]): CompareRow[] {
  const ta = totalsByAccount(a);
  const tb = totalsByAccount(b);
  const ids = [...new Set([...ta.keys(), ...tb.keys()])];
  return ids.map((accountId) => {
    const x = ta.get(accountId) ?? 0;
    const y = tb.get(accountId) ?? 0;
    return { accountId, a: x, b: y, change: y - x };
  });
}
