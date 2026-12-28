import { configDefaults, defineConfig } from 'vitest/config';
import viteConfig from './vite.config';

export default defineConfig(async env => {
  const baseConfig = await viteConfig(env);

  return {
    ...baseConfig,
    test: {
      ...baseConfig.test,
      include: ['**/*.live.test.ts'],
      exclude: [...configDefaults.exclude, 'src/electron-app/**'],
    },
  };
});
