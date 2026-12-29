import type { Core } from '@strapi/strapi';
import { seedNexus } from './bootstrap/seed-nexus';

export default {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * Upserts NEXUS pages and widget instances by urlPattern / name.
   * Safe to run on every `cms:serve` — will not duplicate pages.
   */
  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    try {
      await seedNexus(strapi);
    } catch (error) {
      strapi.log.error('[nexus-seed] failed');
      strapi.log.error(error);
    }
  },
};
