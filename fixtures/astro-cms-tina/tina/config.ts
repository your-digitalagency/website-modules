import { defineConfig } from "tinacms";
import { createCmsTinaCollections } from "@website-modules/cms-tina";

const branch = process.env.NEXT_PUBLIC_TINA_BRANCH ?? process.env.HEAD ?? "main";

export default defineConfig({
  branch,
  clientId: process.env.NEXT_PUBLIC_TINA_CLIENT_ID ?? null,
  token: process.env.TINA_TOKEN ?? null,
  media: {
    tina: {
      mediaRoot: "uploads",
      publicFolder: "public"
    }
  },
  build: {
    outputFolder: "admin",
    publicFolder: "public"
  },
  schema: {
    collections: createCmsTinaCollections()
  }
});
