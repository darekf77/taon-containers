import type { EnvOptions } from 'tnp/src';
import baseEnv from './env.angular-node-app.__';

const env: Partial<EnvOptions> = {
  ...baseEnv,
  build: {
    ...baseEnv.build,
    // ssr not supported on cloudflare yet
    ssr: false,
  },
  website: {
    ...baseEnv.website,
    useDomain: true,
  },
};
export default env;
