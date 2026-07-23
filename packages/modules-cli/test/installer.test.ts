import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { describe, expect, test } from "bun:test";
import { doctor, installCmsStrapi, installCmsTina, listModules } from "../src/installer.ts";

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

describe("cms-tina installer", () => {
  test("installs Tina files and preserves custom Astro dev args", async () => {
    const cwd = await makeFixture();

    await installCmsTina({ cwd, moduleRef: "workspace:*" });

    const packageJson = JSON.parse(await readFile(join(cwd, "package.json"), "utf8")) as {
      scripts: Record<string, string>;
      dependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    };

    expect(packageJson.scripts.dev).toBe(
      "tinacms build --skip-cloud-checks --skip-indexing --skip-search-index && astro dev --port 5555"
    );
    expect(packageJson.scripts.build).toBe("tinacms build && astro build");
    expect(packageJson.dependencies["@website-modules/cms-tina"]).toBe("workspace:*");
    expect(packageJson.dependencies.tinacms).toBe("3.11.0");
    expect(packageJson.devDependencies["@tinacms/cli"]).toBe("2.5.6");

    expect(await readFile(join(cwd, "tina/config.ts"), "utf8")).toContain("defineConfig");
    expect(await readFile(join(cwd, "src/content.config.ts"), "utf8")).toContain("defineCmsContentCollections");
    expect(await readFile(join(cwd, "src/middleware.ts"), "utf8")).toContain("/admin/index.html");
    expect((await doctor(cwd)).hasCmsTina).toBe(true);
  });

  test("can run twice without wrapping scripts twice", async () => {
    const cwd = await makeFixture();

    await installCmsTina({ cwd, moduleRef: "workspace:*" });
    await installCmsTina({ cwd, moduleRef: "workspace:*" });

    const packageJson = JSON.parse(await readFile(join(cwd, "package.json"), "utf8")) as {
      scripts: Record<string, string>;
    };

    expect(packageJson.scripts.dev).toBe(
      "tinacms build --skip-cloud-checks --skip-indexing --skip-search-index && astro dev --port 5555"
    );
    expect(packageJson.scripts.build).toBe("tinacms build && astro build");
  });

  test("refuses to overwrite project-owned config", async () => {
    const cwd = await makeFixture();
    await mkdir(join(cwd, "src"), { recursive: true });
    await writeFile(join(cwd, "src/content.config.ts"), "export const collections = {};\n");

    await expect(installCmsTina({ cwd })).rejects.toThrow("Refusing to overwrite existing file");
  });
});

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
    expect(listModules()).toContain("cms-strapi");
  });
});
