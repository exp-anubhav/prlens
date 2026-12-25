function buildHeaders(token) {
  const headers = { Accept: 'application/vnd.github+json' }
  const trimmedToken = token.trim()
  if (trimmedToken) {
    headers.Authorization = `Bearer ${trimmedToken}`
  }
  return headers
}

function throwForGitHubError(response) {
  if (response.ok) return

  const { status } = response
  if (status === 404) {
    throw new Error('Pull Request not found. Verify the URL and make sure the repository is public.')
  }
  if (status === 403) {
    if (response.headers.get('x-ratelimit-remaining') === '0') {
      throw new Error('GitHub public API rate limit reached (60 requests/hr). Try a Demo PR below or add an optional GitHub token.')
    }
    throw new Error('Access forbidden by GitHub API. Check your token permissions.')
  }
  if (status === 401) {
    throw new Error('Invalid GitHub token. Clear the token field or enter a valid Personal Access Token.')
  }
  throw new Error(`GitHub API error (${status}). Please try again.`)
}

export async function fetchPullRequestData({ owner, repo, pullNumber, token = '' }) {
  const headers = buildHeaders(token)
  const baseUrl = `https://api.github.com/repos/${owner}/${repo}/pulls/${pullNumber}`
  const [prResponse, filesResponse] = await Promise.all([
    fetch(baseUrl, { headers }),
    fetch(`${baseUrl}/files?per_page=100`, { headers }),
  ])

  for (const response of [prResponse, filesResponse]) {
    throwForGitHubError(response)
  }

  const [pr, files] = await Promise.all([prResponse.json(), filesResponse.json()])
  const rateLimitResponse = prResponse.headers.has('x-ratelimit-remaining')
    ? prResponse
    : filesResponse
  const remainingHeader = rateLimitResponse.headers.get('x-ratelimit-remaining')
  const limitHeader = rateLimitResponse.headers.get('x-ratelimit-limit')

  return {
    pr,
    files,
    rateLimit: {
      remaining: remainingHeader === null ? null : Number(remainingHeader),
      limit: limitHeader === null ? null : Number(limitHeader),
    },
  }
}

export async function fetchLiveSamplePRUrl(token = '') {
  const response = await fetch(
    'https://api.github.com/repos/vitejs/vite/pulls?state=all&per_page=10',
    { headers: buildHeaders(token) },
  )
  throwForGitHubError(response)

  const pullRequests = await response.json()
  if (!Array.isArray(pullRequests) || pullRequests.length === 0) {
    throw new Error('No pull requests were found for the live sample. Please try again later.')
  }

  const selectedPR = pullRequests.find((item) => (item.body || '').trim().length >= 80) || pullRequests[0]
  if (typeof selectedPR?.html_url !== 'string' || !selectedPR.html_url) {
    throw new Error('GitHub did not return a valid URL for the live sample pull request.')
  }
  return selectedPR.html_url
}
