import { copyFile, mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { strapiDefaultLocale } from "@website-modules/cms-strapi";

type JsonObject = Record<string, unknown>;

export type InstallOptions = {
  cwd: string;
  moduleRef?: string;
};

export type InstallCmsStrapiOptions = InstallOptions & {
  strapiTarget?: string;
};

export type InstallResult = {
  changed: string[];
};

const defaultCmsStrapiModuleRef = "github:your-digitalagency/website-modules#cms-strapi-v0.1.0";
const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const strapiStarterPath = join(repositoryRoot, "modules/cms-strapi/strapi");
const skippedStrapiStarterEntries = new Set([
  ".env",
  ".strapi",
  ".strapi-updater.json",
  ".tmp",
  "build",
  "dist",
  "node_modules",
  "package-lock.json"
]);

const fileExists = async (path: string) => {
  try {
    await readFile(path, "utf8");
    return true;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return false;
    }
    throw error;
  }
};

const pathExists = async (path: string) => {
  try {
    await stat(path);
    return true;
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") {
      return false;
    }
    throw error;
  }
};

const readJsonObject = async (path: string): Promise<JsonObject> => {
  const parsed: unknown = JSON.parse(await readFile(path, "utf8"));
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`${path} must contain a JSON object`);
  }
  return parsed as JsonObject;
};

const getRecord = (json: JsonObject, key: string): Record<string, string> => {
  const value = json[key];
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    const record: Record<string, string> = {};
    json[key] = record;
    return record;
  }
  return value as Record<string, string>;
};

const writeIfChanged = async (path: string, content: string, changed: string[]) => {
  if (await fileExists(path)) {
    const current = await readFile(path, "utf8");
    if (current === content) {
      return;
    }
    throw new Error(`Refusing to overwrite existing file: ${path}`);
  }

  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content);
  changed.push(path);
};

const copyStarterDirectory = async (source: string, target: string, changed: string[]) => {
  const entries = await readdir(source, { withFileTypes: true });

  await mkdir(target, { recursive: true });
  changed.push(target);

  for (const entry of entries) {
    if (skippedStrapiStarterEntries.has(entry.name)) {
      continue;
    }

    const sourcePath = join(source, entry.name);
    const targetPath = join(target, entry.name);

    if (entry.isDirectory()) {
      await copyStarterDirectory(sourcePath, targetPath, changed);
      continue;
    }

    await mkdir(dirname(targetPath), { recursive: true });
    await copyFile(sourcePath, targetPath);
    changed.push(targetPath);
  }
};

const installStrapiStarter = async (cwd: string, strapiTarget: string, changed: string[]) => {
  const target = resolve(cwd, strapiTarget);
  await copyStarterDirectory(strapiStarterPath, target, changed);
  changed.push(`${relative(cwd, target)}/package-lock.json skipped; run npm install in the Strapi backend`);
};

const strapiContentConfig = () => `import { defineCmsStrapiCollections, strapiDefaultLocale } from "@website-modules/cms-strapi/astro";

const baseUrl = import.meta.env.STRAPI_URL ?? "http://localhost:1337";
const token = import.meta.env.STRAPI_API_TOKEN;
const locale = import.meta.env.STRAPI_DEFAULT_LOCALE ?? strapiDefaultLocale;

export const collections = defineCmsStrapiCollections({
  baseUrl,
  token,
  locale
});
`;

const strapiEnvExample = `STRAPI_URL=http://localhost:1337
STRAPI_API_TOKEN=
STRAPI_DEFAULT_LOCALE=${strapiDefaultLocale}
`;

const mergeEnvExample = async (cwd: string, content: string, changed: string[]) => {
  const envPath = join(cwd, ".env.example");
  if (await fileExists(envPath)) {
    const current = await readFile(envPath, "utf8");
    const missing = content
      .split("\n")
      .filter((line) => line && !current.includes(`${line.split("=")[0]}=`));
    if (missing.length > 0) {
      await writeFile(envPath, `${current.trimEnd()}\n${missing.join("\n")}\n`);
      changed.push(envPath);
    }
  } else {
    await writeFile(envPath, content);
    changed.push(envPath);
  }
};

export const installCmsStrapi = async ({
  cwd,
  moduleRef = defaultCmsStrapiModuleRef,
  strapiTarget
}: InstallCmsStrapiOptions): Promise<InstallResult> => {
  const changed: string[] = [];
  if (strapiTarget) {
    const target = resolve(cwd, strapiTarget);
    if (await pathExists(target)) {
      throw new Error(`Refusing to overwrite existing Strapi starter directory: ${target}`);
    }
  }

  const packageJsonPath = join(cwd, "package.json");
  const packageJson = await readJsonObject(packageJsonPath);
  const dependencies = getRecord(packageJson, "dependencies");

  dependencies["@website-modules/cms-strapi"] = moduleRef;
  await writeFile(packageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`);
  changed.push(packageJsonPath);

  await writeIfChanged(join(cwd, "src/content.config.ts"), strapiContentConfig(), changed);
  await mergeEnvExample(cwd, strapiEnvExample, changed);
  if (strapiTarget) {
    await installStrapiStarter(cwd, strapiTarget, changed);
  }

  return { changed };
};

export const listModules = () => ["cms-strapi"];

export const doctor = async (cwd: string) => {
  const packageJson = await readJsonObject(join(cwd, "package.json"));
  const dependencies = getRecord(packageJson, "dependencies");
  return {
    hasCmsStrapi: typeof dependencies["@website-modules/cms-strapi"] === "string",
    hasStrapiContentConfig:
      (await fileExists(join(cwd, "src/content.config.ts"))) &&
      (await readFile(join(cwd, "src/content.config.ts"), "utf8")).includes("@website-modules/cms-strapi")
  };
};
