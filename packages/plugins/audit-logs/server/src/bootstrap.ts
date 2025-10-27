import type { Core } from '@strapi/types';
import { getService } from './utils/get-service';

const subscribeToLifecycles = ({ strapi }: { strapi: Core.Strapi }) => {
  const auditLogService = getService('audit-log');

  strapi.db.lifecycles.subscribe(async (event) => {
    const { action, model, result, params } = event;
    const { data, where } = params;
    const { uid } = model;

    const { getUserInfo, calculateChangedFields } = auditLogService;

    // Get user from context if available
    const ctx = strapi.requestContext.get();
    const userInfo = getUserInfo(ctx);

    switch (action) {
      case 'beforeCreate': {
        // Nothing to do here
        break;
      }
      case 'afterCreate': {
        await auditLogService.create({
          action: 'create',
          contentType: uid,
          documentId: result.id,
          payload: result,
          ...userInfo,
        });
        break;
      }
      case 'beforeUpdate': {
        // Store previous state in context
        if (ctx) {
          const previousValue = await strapi.db.query(uid).findOne({ where });
          ctx.state.previousValue = previousValue;
        }
        break;
      }
      case 'afterUpdate': {
        const previousValue = ctx?.state?.previousValue;
        const { changedFields, previousValues } = calculateChangedFields(previousValue, result);

        await auditLogService.create({
          action: 'update',
          contentType: uid,
          documentId: result.id,
          payload: result,
          changedFields,
          previousValues,
          ...userInfo,
        });
        break;
      }
      case 'beforeDelete': {
        // Store previous state in context
        if (ctx) {
          const previousValue = await strapi.db.query(uid).findOne({ where });
          ctx.state.previousValue = previousValue;
        }
        break;
      }
      case 'afterDelete': {
        const previousValue = ctx?.state?.previousValue;
        await auditLogService.create({
          action: 'delete',
          contentType: uid,
          documentId: where.id,
          payload: previousValue,
          ...userInfo,
        });
        break;
      }
      // TODO: Add support for publish/unpublish actions
      default:
        break;
    }
  });
};

export default async ({ strapi }: { strapi: Core.Strapi }) => {
  subscribeToLifecycles({ strapi });
};
