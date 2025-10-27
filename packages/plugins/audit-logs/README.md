# Strapi Audit Log Plugin

This plugin provides automated audit logging for all content changes performed through Strapi's Content API.

## Architectural Overview

The audit logging system integrates with Strapi using lifecycle hooks. It listens for create, update, and delete events on all content types and records the changes in a dedicated `audit_logs` collection.

The plugin also exposes a REST API endpoint to retrieve, filter, and paginate audit logs.

## Implementation Details

### Lifecycle Hooks

The plugin subscribes to Strapi's `beforeCreate`, `afterCreate`, `beforeUpdate`, `afterUpdate`, `beforeDelete`, and `afterDelete` lifecycle hooks.

- In `beforeUpdate` and `beforeDelete`, the plugin fetches the current state of the document and stores it in the request context.
- In `afterCreate`, `afterUpdate`, and `afterDelete`, the plugin creates an audit log entry with the following information:
  - **Content type name and record ID**
  - **Action type** (create, update, delete)
  - **Timestamp**
  - **User** (if authenticated)
  - **Changed fields** or **full payload** depending on the action type

### REST API

The plugin provides the following REST API endpoint:

- `GET /audit-logs` - Retrieve a list of audit logs.

The endpoint supports the following filters:

- `contentType` - Filter by content type
- `userId` - Filter by user ID
- `action` - Filter by action type
- `startDate` and `endDate` - Filter by date range

The endpoint also supports pagination and sorting.

### Access Control

Access to the `/audit-logs` endpoint is restricted to users with the `read_audit_logs` permission.

### Configuration

The plugin can be configured in the `config/plugins.js` file:

```javascript
module.exports = {
  'audit-logs': {
    enabled: true,
    excludeContentTypes: ['admin::user'],
  },
};
```

- `enabled` - Enable or disable logging globally.
- `excludeContentTypes` - Specify content types to exclude from logging.
