#!/usr/bin/env bun
import { doctor, installCmsStrapi, listModules } from "./installer.ts";

const [, , command, moduleName, ...flags] = process.argv;

const getFlagValue = (name: string) => {
  const prefix = `${name}=`;
  return flags.find((flag) => flag.startsWith(prefix))?.slice(prefix.length);
};

if (command === "list") {
  console.log(listModules().join("\n"));
} else if (command === "doctor") {
  console.log(JSON.stringify(await doctor(process.cwd()), null, 2));
} else if (command === "add" && moduleName === "cms-strapi") {
  const result = await installCmsStrapi({
    cwd: process.cwd(),
    moduleRef: getFlagValue("--module-ref"),
    strapiTarget: getFlagValue("--strapi-target")
  });
  console.log(`Installed cms-strapi (${result.changed.length} changes)`);
} else {
  console.error(
    "Usage: website-modules add cms-strapi [--module-ref=<git-ref>] [--strapi-target=<path>] | list | doctor"
  );
  process.exit(1);
}
