#!/usr/bin/env bun
import { doctor, installCmsStrapi, installCmsTina, listModules } from "./installer.ts";

const [, , command, moduleName, ...flags] = process.argv;

const getFlagValue = (name: string) => {
  const prefix = `${name}=`;
  return flags.find((flag) => flag.startsWith(prefix))?.slice(prefix.length);
};

if (command === "list") {
  console.log(listModules().join("\n"));
} else if (command === "doctor") {
  console.log(JSON.stringify(await doctor(process.cwd()), null, 2));
} else if (command === "add" && moduleName === "cms-tina") {
  const result = await installCmsTina({
    cwd: process.cwd(),
    moduleRef: getFlagValue("--module-ref")
  });
  console.log(`Installed cms-tina (${result.changed.length} changes)`);
} else if (command === "add" && moduleName === "cms-strapi") {
  const result = await installCmsStrapi({
    cwd: process.cwd(),
    moduleRef: getFlagValue("--module-ref")
  });
  console.log(`Installed cms-strapi (${result.changed.length} changes)`);
} else {
  console.error("Usage: website-modules add <cms-tina|cms-strapi> [--module-ref=<git-ref>] | list | doctor");
  process.exit(1);
}
