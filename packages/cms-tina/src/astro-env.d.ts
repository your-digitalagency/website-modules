declare module "astro:content" {
  type SchemaValue = {
    optional(): SchemaValue;
    default(value: unknown): SchemaValue;
  };

  type ZodLike = {
    string(): SchemaValue;
    boolean(): SchemaValue;
    array(value: SchemaValue): SchemaValue;
    object(value: Record<string, SchemaValue>): SchemaValue;
    coerce: {
      date(): SchemaValue;
    };
  };

  export const z: ZodLike;
  export const defineCollection: (config: unknown) => unknown;
}

declare module "astro/loaders" {
  export const glob: (config: { pattern: string; base: string }) => unknown;
}
