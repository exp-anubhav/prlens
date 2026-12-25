const INVALID_INPUT_MESSAGE =
  'Enter a valid GitHub PR URL (e.g., https://github.com/owner/repo/pull/123) or shorthand (owner/repo#123).'

export function parsePRInput(rawInput) {
  const input = typeof rawInput === 'string' ? rawInput.trim() : ''

  const shorthandMatch = input.match(/^([\w.-]+)\/([\w.-]+)#(\d+)$/)
  if (shorthandMatch) {
    const pullNumber = Number(shorthandMatch[3])
    if (Number.isSafeInteger(pullNumber) && pullNumber > 0) {
      return {
        owner: shorthandMatch[1],
        repo: shorthandMatch[2],
        pullNumber,
      }
    }
  }

  const urlInput = /^https?:\/\//i.test(input) ? input : `https://${input}`
  try {
    const url = new URL(urlInput)
    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
      throw new Error(INVALID_INPUT_MESSAGE)
    }
    if (url.hostname.toLowerCase() !== 'github.com' || url.port || url.username || url.password) {
      throw new Error(INVALID_INPUT_MESSAGE)
    }

    const pathMatch = url.pathname.match(/^\/([^/]+)\/([^/]+)\/pull\/(\d+)(?:\/(?:files|commits))?\/?$/i)
    if (!pathMatch) {
      throw new Error(INVALID_INPUT_MESSAGE)
    }

    const pullNumber = Number(pathMatch[3])
    if (!Number.isSafeInteger(pullNumber) || pullNumber <= 0) {
      throw new Error(INVALID_INPUT_MESSAGE)
    }

    return {
      owner: pathMatch[1],
      repo: pathMatch[2].replace(/\.git$/i, ''),
      pullNumber,
    }
  } catch {
    throw new Error(INVALID_INPUT_MESSAGE)
  }
}
