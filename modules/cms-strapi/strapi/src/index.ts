import type { Core } from '@strapi/strapi';

const czechLocale = {
  code: 'cs',
  name: 'Czech (cs)',
};

type I18nLocale = {
  id: number;
  code: string;
  name?: string | null;
};

type I18nLocaleService = {
  findByCode(code: string): Promise<I18nLocale | null>;
  create(locale: typeof czechLocale): Promise<I18nLocale>;
  setDefaultLocale(locale: Pick<I18nLocale, 'code'>): Promise<void>;
  getDefaultLocale(): Promise<string | null>;
};

const getLocaleService = (strapi: Core.Strapi) =>
  strapi.plugin('i18n').service('locales') as I18nLocaleService;

const ensureCzechContentLocale = async (strapi: Core.Strapi) => {
  const locales = getLocaleService(strapi);
  const locale = (await locales.findByCode(czechLocale.code)) ?? (await locales.create(czechLocale));
  const defaultLocale = await locales.getDefaultLocale();

  if (defaultLocale !== czechLocale.code) {
    await locales.setDefaultLocale(locale);
  }
};

const preferCzechForAdminUsers = async (strapi: Core.Strapi) => {
  await strapi.db.query('admin::user').updateMany({
    where: {
      $or: [{ preferedLanguage: null }, { preferedLanguage: { $ne: czechLocale.code } }],
    },
    data: {
      preferedLanguage: czechLocale.code,
    },
  });
};

export default {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register() {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await ensureCzechContentLocale(strapi);
    await preferCzechForAdminUsers(strapi);
  },
};
