/**
 * page controller
 */

import { factories } from '@strapi/strapi';
import { hydrateNestedWidgetInstances } from '../../../utils/hydrate-nested-widgets';

export default factories.createCoreController('api::page.page', ({ strapi }) => ({
  async find(ctx) {
    const response = await super.find(ctx);
    await hydrateNestedWidgetInstances(strapi, response?.data);
    return response;
  },

  async findOne(ctx) {
    const response = await super.findOne(ctx);
    await hydrateNestedWidgetInstances(strapi, response?.data);
    return response;
  },
}));
