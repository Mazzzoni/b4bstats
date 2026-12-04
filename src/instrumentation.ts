import * as Sentry from '@sentry/nextjs';

// Server and edge errors go to the error tracker named by SENTRY_DSN (runtime env); without it the SDK is a no-op.
export function register() {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    release: process.env.SENTRY_RELEASE || undefined,
    environment: process.env.NODE_ENV,
    // No personal data: no user (IP address), cookies, headers or bodies.
    dataCollection: { userInfo: false, cookies: false, httpHeaders: false, httpBodies: [] },
  });
}

export const onRequestError = Sentry.captureRequestError;
