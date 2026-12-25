const passingBody = `## Summary
Adds an accessible dark mode toggle that follows the operating system preference by default and remembers a user's explicit choice. The control exposes its state to assistive technology and keeps the selected theme synchronized across the application.

Fixes #89

## Changes
- Adds a keyboard-operable theme toggle with a visible focus state.
- Reads the system color preference on first visit and stores later choices.
- Applies theme colors consistently to navigation, forms, and content panels.

## How to test
1. Open the settings page and use Tab to focus the theme toggle.
2. Toggle between light and dark modes and confirm the page updates.
3. Reload after choosing a theme and confirm the selection is remembered.
4. With no saved choice, change the system preference and reload.

- [x] Added component tests for theme selection and keyboard interaction.
- [x] Checked contrast and focus visibility in both themes.
- [x] Verified the system preference fallback.`

export const DEMO_PRS = {
  passing: {
    label: 'Accessible dark mode toggle',
    description: 'A focused feature change with a linked issue, clear test steps, and a small reviewable diff.',
    url: 'https://github.com/swoc-community/open-ui/pull/142',
    pr: {
      url: 'https://api.github.com/repos/swoc-community/open-ui/pulls/142',
      html_url: 'https://github.com/swoc-community/open-ui/pull/142',
      number: 142,
      state: 'open',
      title: 'feat(theme): add accessible dark mode toggle with system preference sync',
      user: {
        login: 'anubhav-dev',
        avatar_url: 'https://avatars.githubusercontent.com/u/9919?v=4',
        html_url: 'https://github.com/open-ui-contributor',
      },
      body: passingBody,
      created_at: '2026-11-18T10:30:00Z',
      updated_at: '2026-11-20T15:45:00Z',
      additions: 148,
      deletions: 32,
      changed_files: 5,
      draft: false,
      merged: false,
      mergeable: true,
      mergeable_state: 'clean',
      base: {
        ref: 'main',
        sha: 'a3f45b8e1cd2046789abcdef0123456789abcdef',
        repo: { full_name: 'swoc-community/open-ui' },
      },
      head: { ref: 'feat/accessible-dark-mode', sha: 'b4e56c9f2de315789abcdef0123456789abcdef01' },
    },
    files: [
      {
        filename: 'src/components/ThemeToggle.jsx',
        status: 'added',
        additions: 72,
        deletions: 0,
        changes: 72,
        blob_url: 'https://github.com/swoc-community/open-ui/blob/feat/accessible-dark-mode/src/components/ThemeToggle.jsx',
        raw_url: 'https://github.com/swoc-community/open-ui/raw/feat/accessible-dark-mode/src/components/ThemeToggle.jsx',
        contents_url: 'https://api.github.com/repos/swoc-community/open-ui/contents/src/components/ThemeToggle.jsx',
      },
      {
        filename: 'src/components/ThemeToggle.test.jsx',
        status: 'added',
        additions: 48,
        deletions: 0,
        changes: 48,
        blob_url: 'https://github.com/swoc-community/open-ui/blob/feat/accessible-dark-mode/src/components/ThemeToggle.test.jsx',
        raw_url: 'https://github.com/swoc-community/open-ui/raw/feat/accessible-dark-mode/src/components/ThemeToggle.test.jsx',
        contents_url: 'https://api.github.com/repos/swoc-community/open-ui/contents/src/components/ThemeToggle.test.jsx',
      },
      {
        filename: 'src/hooks/useThemePreference.js',
        status: 'added',
        additions: 19,
        deletions: 0,
        changes: 19,
        blob_url: 'https://github.com/swoc-community/open-ui/blob/feat/accessible-dark-mode/src/hooks/useThemePreference.js',
        raw_url: 'https://github.com/swoc-community/open-ui/raw/feat/accessible-dark-mode/src/hooks/useThemePreference.js',
        contents_url: 'https://api.github.com/repos/swoc-community/open-ui/contents/src/hooks/useThemePreference.js',
      },
      {
        filename: 'src/styles/theme.css',
        status: 'modified',
        additions: 9,
        deletions: 24,
        changes: 33,
        blob_url: 'https://github.com/swoc-community/open-ui/blob/feat/accessible-dark-mode/src/styles/theme.css',
        raw_url: 'https://github.com/swoc-community/open-ui/raw/feat/accessible-dark-mode/src/styles/theme.css',
        contents_url: 'https://api.github.com/repos/swoc-community/open-ui/contents/src/styles/theme.css',
      },
      {
        filename: 'src/pages/SettingsPage.jsx',
        status: 'modified',
        additions: 0,
        deletions: 8,
        changes: 8,
        blob_url: 'https://github.com/swoc-community/open-ui/blob/feat/accessible-dark-mode/src/pages/SettingsPage.jsx',
        raw_url: 'https://github.com/swoc-community/open-ui/raw/feat/accessible-dark-mode/src/pages/SettingsPage.jsx',
        contents_url: 'https://api.github.com/repos/swoc-community/open-ui/contents/src/pages/SettingsPage.jsx',
      },
    ],
  },
  needsWork: {
    label: 'Unclear update with merge conflicts',
    description: 'A deliberately rough demo PR with an oversized diff and no verification details.',
    url: 'https://github.com/swoc-community/open-ui/pull/158',
    pr: {
      url: 'https://api.github.com/repos/swoc-community/open-ui/pulls/158',
      html_url: 'https://github.com/swoc-community/open-ui/pull/158',
      number: 158,
      state: 'open',
      title: 'update files',
      user: {
        login: 'alex-contrib',
        avatar_url: 'https://avatars.githubusercontent.com/u/9919?v=4',
        html_url: 'https://github.com/open-ui-contributor',
      },
      body: 'Quick cleanup only.',
      created_at: '2026-11-21T09:10:00Z',
      updated_at: '2026-11-21T09:10:00Z',
      additions: 940,
      deletions: 210,
      changed_files: 24,
      draft: false,
      merged: false,
      mergeable: false,
      mergeable_state: 'dirty',
      base: {
        ref: 'main',
        sha: 'a3f45b8e1cd2046789abcdef0123456789abcdef',
        repo: { full_name: 'swoc-community/open-ui' },
      },
      head: { ref: 'quick-updates', sha: 'c5f67da03ef42689abcdef0123456789abcdef012' },
    },
    files: [
      {
        filename: 'src/components/Navigation.jsx',
        status: 'modified',
        additions: 85,
        deletions: 18,
        changes: 103,
        blob_url: 'https://github.com/swoc-community/open-ui/blob/quick-updates/src/components/Navigation.jsx',
        raw_url: 'https://github.com/swoc-community/open-ui/raw/quick-updates/src/components/Navigation.jsx',
        contents_url: 'https://api.github.com/repos/swoc-community/open-ui/contents/src/components/Navigation.jsx',
      },
      {
        filename: 'src/pages/Dashboard.jsx',
        status: 'modified',
        additions: 120,
        deletions: 25,
        changes: 145,
        blob_url: 'https://github.com/swoc-community/open-ui/blob/quick-updates/src/pages/Dashboard.jsx',
        raw_url: 'https://github.com/swoc-community/open-ui/raw/quick-updates/src/pages/Dashboard.jsx',
        contents_url: 'https://api.github.com/repos/swoc-community/open-ui/contents/src/pages/Dashboard.jsx',
      },
      {
        filename: 'src/styles/layout.css',
        status: 'modified',
        additions: 95,
        deletions: 35,
        changes: 130,
        blob_url: 'https://github.com/swoc-community/open-ui/blob/quick-updates/src/styles/layout.css',
        raw_url: 'https://github.com/swoc-community/open-ui/raw/quick-updates/src/styles/layout.css',
        contents_url: 'https://api.github.com/repos/swoc-community/open-ui/contents/src/styles/layout.css',
      },
      {
        filename: 'src/utils/formatDate.js',
        status: 'modified',
        additions: 64,
        deletions: 12,
        changes: 76,
        blob_url: 'https://github.com/swoc-community/open-ui/blob/quick-updates/src/utils/formatDate.js',
        raw_url: 'https://github.com/swoc-community/open-ui/raw/quick-updates/src/utils/formatDate.js',
        contents_url: 'https://api.github.com/repos/swoc-community/open-ui/contents/src/utils/formatDate.js',
      },
    ],
  },
}
