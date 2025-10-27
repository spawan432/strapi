import type { Core } from '@strapi/types';
import { errors } from '@strapi/utils';
import { differenceWith, isEqual, omit } from 'lodash';

const { ApplicationError } = errors;

export interface AuditLogData {
  action: 'create' | 'update' | 'delete' | 'publish' | 'unpublish';
  contentType: string;
  documentId: string;
  userId?: number;
  userName?: string;
  userEmail?: string;
  payload?: any;
  changedFields?: string[];
  previousValues?: any;
}

const auditLogService = ({ strapi }: { strapi: Core.Strapi }) => ({
  /**
   * Create an audit log entry
   */
  async create(data: AuditLogData) {
    const config = strapi.config.get('plugin.audit-logs') as { enabled: boolean; excludeContentTypes: string[] };
    
    // Check if audit logging is enabled
    if (config.enabled === false) {
      return null;
    }

    // Check if content type is excluded
    const excludedContentTypes = config.excludeContentTypes || [];
    if (excludedContentTypes.includes(data.contentType)) {
      return null;
    }

    try {
      const auditLog = await strapi.documents('plugin::audit-logs.audit-log').create({
        data: {
          ...data,
          timestamp: new Date(),
        },
      });

      return auditLog;
    } catch (error) {
      strapi.log.error('Failed to create audit log:', error);
      return null;
    }
  },

  /**
   * Find audit logs with filters and pagination
   */
  async find(params: any = {}) {
    const { filters = {}, sort = { timestamp: 'desc' }, pagination = {} } = params;

    try {
      const auditLogs = await strapi.documents('plugin::audit-logs.audit-log').findMany({
        filters,
        sort,
        ...pagination,
      });

      return auditLogs;
    } catch (error) {
      strapi.log.error('Failed to find audit logs:', error);
      throw new ApplicationError('Failed to retrieve audit logs');
    }
  },

  /**
   * Count audit logs with filters
   */
  async count(params: any = {}) {
    const { filters = {} } = params;

    try {
      // @ts-ignore - count method exists but might not be in types
      const count = await strapi.db.query('plugin::audit-logs.audit-log').count({
        where: filters,
      });

      return count;
    } catch (error) {
      strapi.log.error('Failed to count audit logs:', error);
      throw new ApplicationError('Failed to count audit logs');
    }
  },

  /**
   * Calculate changed fields between old and new data
   */
  calculateChangedFields(oldData: any, newData: any): { changedFields: string[]; previousValues: any } {
    if (!oldData || !newData) {
      return { changedFields: [], previousValues: {} };
    }

    // Fields to ignore in comparison
    const ignoredFields = ['id', 'createdAt', 'updatedAt', 'publishedAt', 'createdBy', 'updatedBy'];
    
    const cleanOldData = omit(oldData, ignoredFields);
    const cleanNewData = omit(newData, ignoredFields);

    const changedFields: string[] = [];
    const previousValues: any = {};

    // Check each field in new data
    Object.keys(cleanNewData).forEach((key) => {
      if (!isEqual(cleanOldData[key], cleanNewData[key])) {
        changedFields.push(key);
        previousValues[key] = cleanOldData[key];
      }
    });

    // Check for deleted fields
    Object.keys(cleanOldData).forEach((key) => {
      if (!(key in cleanNewData)) {
        changedFields.push(key);
        previousValues[key] = cleanOldData[key];
      }
    });

    return { changedFields, previousValues };
  },

  /**
   * Extract user information from context
   */
  getUserInfo(ctx: any) {
    const user = ctx?.state?.user;
    
    if (!user) {
      return {
        userId: undefined,
        userName: undefined,
        userEmail: undefined,
      };
    }

    return {
      userId: user.id,
      userName: user.username || user.firstname || user.lastname 
        ? `${user.firstname || ''} ${user.lastname || ''}`.trim() 
        : undefined,
      userEmail: user.email,
    };
  },
});

export default auditLogService;
