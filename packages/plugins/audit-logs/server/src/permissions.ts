const pluginPermissions = {
  // This permission will be used by the admin panel to determine if a user can read audit logs
  'plugin::audit-logs.read': [{ action: 'plugin::audit-logs.read', subject: null }],
};

export default pluginPermissions;
