declare module "astro:content" {
  type SchemaValue = {
    nullable(): SchemaValue;
    optional(): SchemaValue;
    passthrough(): SchemaValue;
  };

  type ZodLike = {
    number(): SchemaValue;
    string(): SchemaValue;
    object(value: Record<string, SchemaValue>): SchemaValue;
  };

  export const z: ZodLike;
  export const defineCollection: (config: unknown) => unknown;
}
