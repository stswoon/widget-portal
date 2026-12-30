import { config } from './config.js';
import { createApp } from './app.js';
import { createDcProvider } from './providers/dc.js';
import { createStrapiProvider } from './providers/strapi.js';

const provider =
  config.cmsProvider === 'strapi' ? createStrapiProvider(config) : createDcProvider(config);

const app = createApp({ config, provider });

app.listen(config.port, '0.0.0.0', () => {
  console.log(
    `cms-adapter listening on 0.0.0.0:${config.port} provider=${config.cmsProvider}`
  );
});
