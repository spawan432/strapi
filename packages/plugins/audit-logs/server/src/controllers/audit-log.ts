import type { Core } from '@strapi/types';
import { errors } from '@strapi/utils';
import { getService } from '../utils/get-service';

const { ApplicationError } = errors;

export default {
  /**
   * Find audit logs
   */
  async find(ctx) {
    try {
      const { query } = ctx;
      const auditLogService = getService('audit-log');

      const auditLogs = await auditLogService.find(query);
      const total = await auditLogService.count(query);

      ctx.body = {
        data: auditLogs,
        meta: {
          pagination: {
            page: query.page,
            pageSize: query.pageSize,
            pageCount: Math.ceil(total / query.pageSize),
            total,
          },
        },
      };
    } catch (err) {
      ctx.throw(500, err);
    }
  },

  /**
   * Find one audit log
   */
  async findOne(ctx) {
    try {
      const { id } = ctx.params;
      const auditLogService = getService('audit-log');

      const auditLog = await auditLogService.findOne({ where: { id } });

      if (!auditLog) {
        return ctx.notFound('Audit log not found');
      }

      ctx.body = {
        data: auditLog,
      };
    } catch (err) {
      ctx.throw(500, err);
    }
  },
};
