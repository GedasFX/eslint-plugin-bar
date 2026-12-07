import type { Thing } from "./thing.ts";

const label = (thing: Thing) => thing.name;

export const describe = (things: Thing[]) => {
  const names = things.map(label);

  return names.join(", ");
};

export const startedAt = () => {
  const started = new Date();

  return started.toISOString();
};
