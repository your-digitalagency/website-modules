const children = [
  Bun.spawn(["bun", "run", "--cwd", "packages/cms-strapi", "dev"], {
    stdin: "inherit",
    stdout: "inherit",
    stderr: "inherit"
  }),
  Bun.spawn(["npm", "run", "develop"], {
    cwd: "fixtures/strapi-cms",
    stdin: "inherit",
    stdout: "inherit",
    stderr: "inherit"
  })
];

const stop = () => {
  children.forEach((child) => child.kill());
};

process.on("SIGINT", stop);
process.on("SIGTERM", stop);

await Promise.race(children.map((child) => child.exited));
stop();
