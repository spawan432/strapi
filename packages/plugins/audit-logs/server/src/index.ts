import bootstrap from './bootstrap';
import contentTypes from './content-types';
import services from './services';
import routes from './routes';
import controllers from './controllers';

export default () => ({
  bootstrap,
  routes,
  controllers,
  contentTypes,
  services,
});
