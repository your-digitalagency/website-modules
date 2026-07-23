import { mkdir, mkdtemp, readFile, stat, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, test } from "bun:test";
import { doctor, installCmsStrapi, listModules } from "../src/installer.ts";

const makeFixture = async (prefix = "cms-install-") => {
  const cwd = await mkdtemp(join(tmpdir(), prefix));
  await writeFile(
    join(cwd, "package.json"),
    JSON.stringify(
      {
        name: "fixture",
        type: "module",
        scripts: {
          dev: "astro dev --port 5555",
          build: "astro build"
        },
        dependencies: {
          astro: "7.1.3"
        }
      },
      null,
      2
    )
  );
  return cwd;
};

describe("cms-strapi installer", () => {
  test("installs Strapi connector files without changing Astro scripts", async () => {
    const cwd = await makeFixture("cms-strapi-install-");

    await installCmsStrapi({ cwd, moduleRef: "workspace:*" });

    const packageJson = JSON.parse(await readFile(join(cwd, "package.json"), "utf8")) as {
      scripts: Record<string, string>;
      dependencies: Record<string, string>;
    };

    expect(packageJson.scripts.dev).toBe("astro dev --port 5555");
    expect(packageJson.scripts.build).toBe("astro build");
    expect(packageJson.dependencies["@website-modules/cms-strapi"]).toBe("workspace:*");
    expect(packageJson.dependencies["strapi-community-astro-loader"]).toBeUndefined();
    expect(await readFile(join(cwd, "src/content.config.ts"), "utf8")).toContain("defineCmsStrapiCollections");
    expect(await readFile(join(cwd, ".env.example"), "utf8")).toContain("STRAPI_DEFAULT_LOCALE=cs");
    expect((await doctor(cwd)).hasCmsStrapi).toBe(true);
  });

  test("can run twice without duplicating env settings", async () => {
    const cwd = await makeFixture("cms-strapi-install-");

    await installCmsStrapi({ cwd, moduleRef: "workspace:*" });
    await installCmsStrapi({ cwd, moduleRef: "workspace:*" });

    const envExample = await readFile(join(cwd, ".env.example"), "utf8");

    expect(envExample.match(/STRAPI_URL=/g)).toHaveLength(1);
    expect(envExample.match(/STRAPI_API_TOKEN=/g)).toHaveLength(1);
    expect(envExample.match(/STRAPI_DEFAULT_LOCALE=/g)).toHaveLength(1);
  });

  test("merges Strapi env settings into an existing env example", async () => {
    const cwd = await makeFixture("cms-strapi-install-");
    await writeFile(join(cwd, ".env.example"), "EXISTING=value\nSTRAPI_URL=https://cms.example.test\n");

    await installCmsStrapi({ cwd, moduleRef: "workspace:*" });

    const envExample = await readFile(join(cwd, ".env.example"), "utf8");

    expect(envExample).toContain("EXISTING=value");
    expect(envExample).toContain("STRAPI_URL=https://cms.example.test");
    expect(envExample).toContain("STRAPI_API_TOKEN=");
    expect(envExample).toContain("STRAPI_DEFAULT_LOCALE=cs");
    expect(envExample.match(/STRAPI_URL=/g)).toHaveLength(1);
  });

  test("refuses to overwrite project-owned content config", async () => {
    const cwd = await makeFixture("cms-strapi-install-");
    await mkdir(join(cwd, "src"), { recursive: true });
    await writeFile(join(cwd, "src/content.config.ts"), "export const collections = {};\n");

    await expect(installCmsStrapi({ cwd })).rejects.toThrow("Refusing to overwrite existing file");
  });

  test("lists the Strapi module", () => {
    expect(listModules()).toEqual(["cms-strapi"]);
  });

  test("can copy the Strapi backend starter when requested", async () => {
    const cwd = await makeFixture("cms-strapi-install-");
    const target = "client-cms-strapi";

    await installCmsStrapi({ cwd, moduleRef: "workspace:*", strapiTarget: target });

    const backend = join(cwd, target);
    const packageJson = JSON.parse(await readFile(join(backend, "package.json"), "utf8")) as {
      dependencies: Record<string, string>;
    };

    expect(packageJson.dependencies["@strapi/strapi"]).toBe("5.50.2");
    expect(packageJson.dependencies["@strapi/plugin-cloud"]).toBeUndefined();
    expect(await readFile(join(backend, "src/index.ts"), "utf8")).toContain("ensureCzechContentLocale");
    expect(await readFile(join(backend, ".env.example"), "utf8")).toContain("STRAPI_PLUGIN_I18N_INIT_LOCALE_CODE=cs");
    await expect(stat(join(backend, "node_modules"))).rejects.toThrow();
    await expect(stat(join(backend, ".tmp"))).rejects.toThrow();
    await expect(stat(join(backend, "package-lock.json"))).rejects.toThrow();
  });

  test("refuses to overwrite an existing Strapi backend starter directory", async () => {
    const cwd = await makeFixture("cms-strapi-install-");
    const target = "existing-cms-strapi";
    await mkdir(join(cwd, target), { recursive: true });

    await expect(installCmsStrapi({ cwd, strapiTarget: target })).rejects.toThrow(
      "Refusing to overwrite existing Strapi starter directory"
    );
  });
});
