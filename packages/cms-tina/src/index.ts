import type { Collection, TinaField } from "tinacms";

export const tinaDependencyVersions = {
  tinacms: "3.11.0",
  "@tinacms/cli": "2.5.6"
} as const;

export type TinaModuleOptions = {
  branchEnvVar?: string;
  clientIdEnvVar?: string;
  tokenEnvVar?: string;
  mediaRoot?: string;
};

export type TinaCollection = Collection;

const seoFields = (): TinaField[] => [
  { type: "string", name: "seoTitle", label: "SEO title" },
  { type: "string", name: "seoDescription", label: "SEO description", ui: { component: "textarea" } }
];

const imageFields = (): TinaField[] => [
  { type: "image", name: "featuredImage", label: "Featured image" },
  { type: "image", name: "gallery", label: "Gallery", list: true }
];

const publishingFields = (): TinaField[] => [
  { type: "datetime", name: "date", label: "Date" },
  { type: "string", name: "summary", label: "Summary", ui: { component: "textarea" } },
  { type: "string", name: "categories", label: "Categories", list: true },
  { type: "boolean", name: "draft", label: "Draft" }
];

export const createCmsTinaCollections = (): Collection[] => [
  {
    name: "siteSettings",
    label: "Site settings",
    path: "src/content/settings",
    format: "json",
    ui: {
      allowedActions: {
        create: false,
        delete: false
      }
    },
    fields: [
      { type: "string", name: "siteName", label: "Site name", required: true },
      { type: "string", name: "description", label: "Description", ui: { component: "textarea" } },
      ...seoFields()
    ]
  },
  {
    name: "pages",
    label: "Pages",
    path: "src/content/pages",
    format: "md",
    fields: [
      { type: "string", name: "title", label: "Title", isTitle: true, required: true },
      { type: "string", name: "slug", label: "Slug", required: true },
      { type: "rich-text", name: "body", label: "Body", isBody: true },
      ...imageFields(),
      ...seoFields()
    ]
  },
  {
    name: "articles",
    label: "Articles",
    path: "src/content/articles",
    format: "md",
    fields: [
      { type: "string", name: "title", label: "Title", isTitle: true, required: true },
      { type: "rich-text", name: "body", label: "Body", isBody: true },
      ...publishingFields(),
      ...imageFields(),
      ...seoFields()
    ]
  },
  {
    name: "news",
    label: "News posts",
    path: "src/content/news",
    format: "md",
    fields: [
      { type: "string", name: "title", label: "Title", isTitle: true, required: true },
      { type: "rich-text", name: "body", label: "Body", isBody: true },
      ...publishingFields(),
      ...imageFields(),
      ...seoFields()
    ]
  }
];
