const { withSentryConfig } = require('@sentry/nextjs/config');

module.exports = withSentryConfig(
  {
    reactStrictMode: true,
    poweredByHeader: false,
    distDir: process.env.NEXT_DIST_DIR || '.next/main',
    output: 'standalone',
    trailingSlash: true,
    i18n: {
      locales: ['default', 'en', 'fr', 'de', 'es', 'nl', 'ru', 'zh-TW', 'ja', 'ko'],
      defaultLocale: 'default',
      localeDetection: false,
    },
  },
  // Errors only: no source map upload (no auth token), no release creation, no build telemetry.
  {
    silent: true,
    telemetry: false,
    sourcemaps: { disable: true },
    release: { create: false },
  },
);
