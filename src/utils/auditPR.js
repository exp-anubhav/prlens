const LINKED_ISSUE_PATTERN = /(?:fix(?:es|ed)?|close(?:s|d)?|resolve(?:s|d)?)\s+#\d+/i
const TITLE_PREFIX_PATTERN = /^(feat|fix|docs|style|refactor|perf|test|build|ci|chore)(\([^)]+\))?:/i
const GENERIC_TITLE_PATTERN = /^(update|fix|test|wip|changes?|patch)(\s+\S+)?$/i
const VERIFICATION_PATTERN = /(- \[[xX ]\]|how to test|tested|screenshot|verification|!\[.*\]\(.*\))/i

export function auditPR(pr, files = []) {
  const pullRequest = pr || {}
  const body = (pullRequest.body || '').trim()
  const totalLines = (pullRequest.additions || 0) + (pullRequest.deletions || 0)
  const fileCount = pullRequest.changed_files || files.length || 0
  const checks = []

  const linkedIssueMatch = (pullRequest.body || '').match(LINKED_ISSUE_PATTERN)
  checks.push({
    id: 'linkedIssue',
    title: 'Linked Issue',
    score: linkedIssueMatch ? 20 : 0,
    maxScore: 20,
    status: linkedIssueMatch ? 'pass' : 'fail',
    reason: linkedIssueMatch
      ? `Found linked issue reference: ${linkedIssueMatch[0]}.`
      : 'No closing issue keyword found.',
    suggestion: linkedIssueMatch
      ? 'Keep the closing keyword and issue number in the description.'
      : "Add 'Fixes #123' in the PR description to auto-link an issue.",
  })

  let descriptionScore = 0
  let descriptionStatus = 'fail'
  let descriptionReason = 'The PR description is empty.'
  let descriptionSuggestion = 'Add context about the change, its motivation, and any relevant implementation details.'
  if (body.length >= 80) {
    descriptionScore = 20
    descriptionStatus = 'pass'
    descriptionReason = `Description has ${body.length} characters, meeting the 80-character minimum.`
    descriptionSuggestion = 'The description has enough context for reviewers.'
  } else if (body.length > 0) {
    descriptionScore = 10
    descriptionStatus = 'warn'
    descriptionReason = `Description has ${body.length} characters; 80 characters are recommended.`
    descriptionSuggestion = 'Add more context about what changed and why.'
  }
  checks.push({
    id: 'descriptionQuality',
    title: 'Description Quality',
    score: descriptionScore,
    maxScore: 20,
    status: descriptionStatus,
    reason: descriptionReason,
    suggestion: descriptionSuggestion,
  })

  let diffScore = 0
  let diffStatus = 'fail'
  let diffSuggestion = 'Consider splitting this change into smaller, focused pull requests.'
  if (totalLines <= 400 && fileCount <= 12) {
    diffScore = 20
    diffStatus = 'pass'
    diffSuggestion = 'The change is a reviewable size.'
  } else if (totalLines <= 800 && fileCount <= 20) {
    diffScore = 10
    diffStatus = 'warn'
    diffSuggestion = 'Review the scope and consider splitting unrelated changes.'
  }
  checks.push({
    id: 'diffScope',
    title: 'Diff Size & Scope',
    score: diffScore,
    maxScore: 20,
    status: diffStatus,
    reason: `Diff contains ${totalLines} changed lines across ${fileCount} files.`,
    suggestion: diffSuggestion,
  })

  let mergeScore
  let mergeStatus
  let mergeReason
  let mergeSuggestion
  if (pullRequest.merged === true) {
    mergeScore = 20
    mergeStatus = 'pass'
    mergeReason = 'PR is already merged cleanly.'
    mergeSuggestion = 'No action needed.'
  } else if (pullRequest.mergeable === false || pullRequest.mergeable_state === 'dirty') {
    mergeScore = 0
    mergeStatus = 'fail'
    mergeReason = 'Merge conflicts detected. Rebase or merge the base branch before review.'
    mergeSuggestion = 'Resolve the conflicts by rebasing or merging the base branch.'
  } else if (pullRequest.draft === true) {
    mergeScore = 10
    mergeStatus = 'warn'
    mergeReason = 'PR is still marked as Draft.'
    mergeSuggestion = 'Mark the PR ready for review when the work is ready.'
  } else if (pullRequest.mergeable === null) {
    mergeScore = 15
    mergeStatus = 'warn'
    mergeReason = 'GitHub is still calculating mergeability. Re-run in a few seconds.'
    mergeSuggestion = 'Re-run the audit after GitHub finishes calculating mergeability.'
  } else {
    mergeScore = 20
    mergeStatus = 'pass'
    mergeReason = 'Open and free of merge conflicts.'
    mergeSuggestion = 'No action needed.'
  }
  checks.push({
    id: 'mergeReadiness',
    title: 'Merge Readiness',
    score: mergeScore,
    maxScore: 20,
    status: mergeStatus,
    reason: mergeReason,
    suggestion: mergeSuggestion,
  })

  const title = (pullRequest.title || '').trim()
  const hasPrefix = TITLE_PREFIX_PATTERN.test(title)
  const isGeneric = GENERIC_TITLE_PATTERN.test(title)
  const titlePasses = hasPrefix || (title.length >= 15 && !isGeneric)
  checks.push({
    id: 'titleClarity',
    title: 'Title Clarity',
    score: titlePasses ? 10 : 0,
    maxScore: 10,
    status: titlePasses ? 'pass' : 'fail',
    reason: titlePasses
      ? 'Title is descriptive or uses a conventional commit prefix.'
      : 'Use a descriptive title or a conventional prefix like `feat:` or `fix:`.',
    suggestion: titlePasses
      ? 'The title gives reviewers a clear summary.'
      : 'Describe the change clearly, optionally using a prefix such as `feat:` or `fix:`.',
  })

  const testFilesDetected = files.some((file) => /(test|spec|__tests__)/i.test(file.filename || ''))
  const descriptionProofDetected = VERIFICATION_PATTERN.test(pullRequest.body || '')
  const verificationDetected = testFilesDetected || descriptionProofDetected
  const verificationDetails = [
    testFilesDetected ? 'test files detected' : 'no test files detected',
    descriptionProofDetected ? 'verification proof in description detected' : 'no verification proof in description detected',
  ].join('; ')
  let verificationReason = verificationDetected
    ? `Verification evidence found: ${verificationDetails}.`
    : 'No test files or verification notes/screenshots detected.'
  if ((pullRequest.changed_files || 0) > 100) {
    verificationReason += ' (Scanned first 100 changed files due to GitHub API page limit.)'
  }
  checks.push({
    id: 'verificationProof',
    title: 'Tests & Verification Proof',
    score: verificationDetected ? 10 : 0,
    maxScore: 10,
    status: verificationDetected ? 'pass' : 'fail',
    reason: verificationReason,
    suggestion: verificationDetected
      ? 'Keep test coverage or verification details available to reviewers.'
      : 'Add test files or describe how the change was tested; include screenshots when useful.',
  })

  const totalScore = checks.reduce((score, check) => score + check.score, 0)
  const verdict = totalScore >= 80
    ? 'Ready for Review'
    : totalScore >= 50
      ? 'Minor Fixes Needed'
      : 'Not Ready'
  const tone = totalScore >= 80 ? 'emerald' : totalScore >= 50 ? 'amber' : 'rose'

  return {
    totalScore,
    verdict,
    tone,
    checks,
    stats: {
      additions: pullRequest.additions || 0,
      deletions: pullRequest.deletions || 0,
      totalLines,
      changedFiles: fileCount,
    },
  }
}
