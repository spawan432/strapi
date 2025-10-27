export default {
  type: 'content-api',
  routes: [
    {
      method: 'GET',
      path: '/',
      handler: 'audit-log.find',
      config: {
        policies: [],
        auth: {
          scope: ['plugin::audit-logs.read'],
        },
      },
    },
    {
      method: 'GET',
      path: '/:id',
      handler: 'audit-log.findOne',
      config: {
        policies: [],
        auth: {
          scope: ['plugin::audit-logs.read'],
        },
      },
    },
  ],
};
