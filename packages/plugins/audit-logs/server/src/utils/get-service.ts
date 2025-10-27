/**
 * Get a service from the audit-logs plugin
 * @param {string} name - service name
 */
const getService = (name: string) => {
  // @ts-ignore
  return strapi.plugin('audit-logs').service(name);
};

export { getService };
