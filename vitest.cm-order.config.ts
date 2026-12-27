import { configDefaults, defineConfig } from 'vitest/config';
import viteConfig from './vite.config';

export default defineConfig(async env => {
  const baseConfig = await viteConfig(env);

  return {
    ...baseConfig,
    test: {
      ...baseConfig.test,
      include: ['src/shared/const/cm/order/Order.isVisible.test.ts'],
      exclude: [...configDefaults.exclude, 'src/electron-app/**'],
    },
  };
});
