export function generateReviewComment(pr, auditResult) {
  const needsAttention = auditResult.checks.filter(
    (check) => check.status === 'fail' || check.status === 'warn',
  )

  if (auditResult.totalScore >= 90 && needsAttention.length === 0) {
    return `### PR Readiness Audit — ${auditResult.totalScore}/100\n\nThis PR is in excellent shape and ready for review. The changes are clear, well-scoped, and supported by verification. Thanks for the thoughtful work!`
  }

  const items = needsAttention.length > 0
    ? needsAttention.map((check) => `- [ ] **${check.title}:** ${check.suggestion}`).join('\n')
    : '- [x] All readiness checks passed.'

  return `### PR Readiness Audit — ${auditResult.totalScore}/100 (${auditResult.verdict})\n\nThanks for opening this PR. Please consider the following updates before review:\n\n${items}`
}

export function generatePRTemplate(pr) {
  const title = (pr?.title || '').trim()
  return `# ${title || 'Pull Request Title'}

## Summary

<!-- Briefly explain what this PR changes and why. -->

## Linked Issue

<!-- Add a closing reference such as \`Fixes #123\`. -->

## Changes Made

- 

## How to Test

1. 

## Screenshots / Checklist

- [ ] I tested these changes.
- [ ] I added screenshots where they help explain the change.
- [ ] I reviewed the changes for unrelated files or behavior.

<!-- Paste screenshots below, if applicable. -->`
}
