import type { NextConfig } from 'next';
import { fileURLToPath } from 'node:url';

const config: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: fileURLToPath(new URL('../../', import.meta.url)),
  transpilePackages: ['@unipal/ui', '@unipal/api-client'],
  poweredByHeader: false,
  // APK uploads from the download page go through a server action.
  experimental: { serverActions: { bodySizeLimit: '200mb' } },
};

export default config;
