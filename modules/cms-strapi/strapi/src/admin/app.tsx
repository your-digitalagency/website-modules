import type { StrapiApp } from '@strapi/strapi/admin';

export default {
  config: {
    locales: ['cs'],
  },
  bootstrap(app: StrapiApp) {
    console.log(app);
  },
};
