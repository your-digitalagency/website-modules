import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

type DevTarget = {
  name: string;
  description: string;
  script: string;
};

const targets: DevTarget[] = [
  {
    name: "cms-tina",
    description: "run the Tina-installed Astro fixture",
    script: "dev:tina"
  },
  {
    name: "cms-strapi",
    description: "run the local self-hosted Strapi fixture",
    script: "dev:strapi"
  },
  {
    name: "astro-basic",
    description: "run the clean Astro fixture",
    script: "dev:basic"
  }
];

const findTarget = (value: string) => {
  const normalized = value.trim();
  const index = Number.parseInt(normalized, 10);
  if (Number.isInteger(index) && index >= 1 && index <= targets.length) {
    return targets[index - 1];
  }

  return targets.find((target) => target.name === normalized);
};

const chooseTarget = async () => {
  const requested = process.argv[2];
  if (requested) {
    const target = findTarget(requested);
    if (target) {
      return target;
    }

    throw new Error(`Unknown dev target: ${requested}`);
  }

  stdout.write("Choose a dev target:\n");
  targets.forEach((target, index) => {
    stdout.write(`${index + 1}. ${target.name} - ${target.description}\n`);
  });

  const readline = createInterface({ input: stdin, output: stdout });
  try {
    const answer = await readline.question("> ");
    const target = findTarget(answer);
    if (!target) {
      throw new Error(`Unknown dev target: ${answer}`);
    }
    return target;
  } finally {
    readline.close();
  }
};

try {
  const target = await chooseTarget();
  const child = Bun.spawn(["bun", "run", target.script, ...process.argv.slice(3)], {
    stdin: "inherit",
    stdout: "inherit",
    stderr: "inherit"
  });

  process.exit(await child.exited);
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
