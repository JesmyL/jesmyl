import { build } from 'esbuild';
import { pathToFileURL } from 'url';

export const buildBackIndexFile = async () => {
  return Promise.all(
    [
      'initializeBack.cjs',
      'back.index.cjs',
      'watchdog.index.cjs',
      'ssh-bridge.index.cjs',
      'drizzle.schema.cjs',
      'drizzle.config.cjs',
      '/paths.basic.mjs',
      '/paths.mjs',
    ].map(async fileName => {
      const outfile = fileName.startsWith('/') ? fileName.slice(1) : `src/back/${fileName}`;

      await build({
        entryPoints: [`${outfile.slice(0, -4)}.ts`],
        outfile,
        bundle: true,
        minify: false,
        platform: 'node',
        format: fileName.endsWith('.mjs') ? 'esm' : 'cjs',
        keepNames: true,
        minifyWhitespace: true,
        treeShaking: true,
        minifySyntax: true,

        charset: 'utf8',
        external: ['node-schedule', 'web-push', 'ws', 'postgres', 'drizzle-orm', 'drizzle-kit', 'ssh2', './.env.json'],
        dropLabels: ['DEV', 'TEST'],
      });

      return outfile;
    }),
  );
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) void buildBackIndexFile();
