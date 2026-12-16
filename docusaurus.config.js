// @ts-check
// Site configuration. Runs in Node.js at build time.
// See https://docusaurus.io/docs/api/docusaurus-config

import {themes as prismThemes} from 'prism-react-renderer';

// ---- Things to change before launch -------------------------------------
const SITE_NAME = 'AI Testing Concepts';
const SITE_URL = 'https://evals-handbook.pages.dev'; // Cloudflare Pages URL; replace with a custom domain if you add one

// Community links. Leave a value empty ('') and every button/link that uses it stays hidden
// (the Discord button shows "Invite link coming soon").
const GITHUB_REPO_URL = 'https://github.com/manjitgalaxy/evals-handbook';
const GITHUB_BRANCH = 'main';
const DISCORD_INVITE_URL = ''; // e.g. 'https://discord.gg/abc123'
// ------------------------------------------------------------------------

// One docs instance per subject: each gets its own URL prefix and left-panel sidebar.
const SUBJECTS = [
  {id: 'python', label: 'Python'},
  {id: 'concepts', label: 'AI Testing'},
  {id: 'use-cases', label: 'Use Cases'},
  {id: 'tools', label: 'Tools'},
  {id: 'benchmarks', label: 'Benchmarks'},
];

const docsInstances = SUBJECTS.map(({id}) => [
  '@docusaurus/plugin-content-docs',
  /** @type {import('@docusaurus/plugin-content-docs').Options} */
  ({
    id,
    path: `docs/${id}`,
    routeBasePath: id,
    sidebarPath: './sidebars.js',
    showLastUpdateTime: false,
    // "Edit this page" link on every lesson, once the GitHub repo URL is set.
    editUrl: GITHUB_REPO_URL ? `${GITHUB_REPO_URL}/edit/${GITHUB_BRANCH}/` : undefined,
  }),
]);

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: SITE_NAME,
  tagline: 'Learn AI, LLM and agent testing, one concept at a time.',
  favicon: 'img/logo.svg',

  future: {
    v4: true,
  },

  // Read by React pages via useDocusaurusContext().siteConfig.customFields
  customFields: {
    githubRepoUrl: GITHUB_REPO_URL,
    githubBranch: GITHUB_BRANCH,
    discordInviteUrl: DISCORD_INVITE_URL,
  },

  url: SITE_URL,
  baseUrl: '/',
  trailingSlash: false,

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'warn',

  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'throw',
    },
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: false, // subjects are registered as separate docs instances below
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
        sitemap: {
          changefreq: 'weekly',
          priority: 0.5,
        },
      }),
    ],
  ],

  plugins: docsInstances,

  themes: [
    '@docusaurus/theme-mermaid',
    [
      '@easyops-cn/docusaurus-search-local',
      /** @type {import('@easyops-cn/docusaurus-search-local').PluginOptions} */
      ({
        hashed: true,
        indexBlog: false,
        indexPages: false,
        docsRouteBasePath: SUBJECTS.map((s) => s.id),
        docsDir: SUBJECTS.map((s) => `docs/${s.id}`),
        docsPluginIdForPreferredVersion: 'concepts', // there is no "default" docs instance
        highlightSearchTermsOnTargetPage: true,
        searchResultLimits: 10,
        explicitSearchResultPath: true,
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      // TODO(phase 6): add a 1200x630 social card at static/img/social-card.png
      // image: 'img/social-card.png',
      metadata: [
        {name: 'keywords', content: 'AI testing, LLM evals, agent testing, LLM as a judge, RAGAS, LangSmith, Langfuse, tracing, Python for testers'},
      ],
      colorMode: {
        defaultMode: 'light',
        respectPrefersColorScheme: false, // light by default; readers can switch with the toggle
      },
      docs: {
        sidebar: {
          hideable: true,
          autoCollapseCategories: false, // keep sections open when another one is expanded
        },
      },
      navbar: {
        title: SITE_NAME,
        logo: {
          alt: `${SITE_NAME} logo`,
          src: 'img/logo.svg',
        },
        items: [
          ...SUBJECTS.map(({id, label}) => ({
            type: 'docSidebar',
            sidebarId: 'main',
            docsPluginId: id,
            position: 'left',
            label,
          })),
          {to: '/glossary', label: 'Glossary', position: 'left'},
          {to: '/community', label: 'Community', position: 'right'},
          ...(DISCORD_INVITE_URL
            ? [{href: DISCORD_INVITE_URL, position: 'right', className: 'navbar-icon navbar-icon--discord', 'aria-label': 'Discord server'}]
            : []),
          ...(GITHUB_REPO_URL
            ? [{href: GITHUB_REPO_URL, position: 'right', className: 'navbar-icon navbar-icon--github', 'aria-label': 'GitHub repository'}]
            : []),
          {type: 'search', position: 'right'},
        ],
      },
      footer: {
        style: 'light',
        links: [
          {
            title: 'Learn',
            items: SUBJECTS.map(({id, label}) => ({label, to: `/${id}`})),
          },
          {
            title: 'Reference',
            items: [
              {label: 'Glossary', to: '/glossary'},
              {label: 'Tools', to: '/tools'},
              {label: 'Benchmarks', to: '/benchmarks'},
            ],
          },
          {
            title: 'Community',
            items: [
              {label: 'Join the community', to: '/community'},
              {label: 'How to contribute', to: '/community#contribute'},
              ...(DISCORD_INVITE_URL ? [{label: 'Discord', href: DISCORD_INVITE_URL}] : []),
              ...(GITHUB_REPO_URL ? [{label: 'GitHub', href: GITHUB_REPO_URL}] : []),
            ],
          },
        ],
        copyright: `Content licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>. Free to share with credit. Written by the community.`,
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.vsDark,
        additionalLanguages: ['bash', 'json', 'yaml', 'python', 'powershell'],
      },
      mermaid: {
        theme: {light: 'neutral', dark: 'dark'},
      },
    }),
};

export default config;
