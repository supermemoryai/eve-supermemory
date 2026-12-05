import { z } from "zod";

const metadataValue = z.union([z.string(), z.number(), z.boolean(), z.array(z.string())]);

export type SupermemoryApiKey = string | (() => string | Promise<string>);

const apiKey = z.union([
  z.string().min(1),
  z.custom<() => string | Promise<string>>((value) => typeof value === "function"),
]);

function isTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

const namespacePrefix = z
  .string()
  .min(1)
  .max(35)
  .regex(/^[a-zA-Z0-9_.-]+$/);

let containerTagPrefixWarned = false;

const optionsSchema = z.object({
  apiKey,
  captureSubagents: z.boolean().default(false),
  captureHeadless: z.boolean().default(false),
  namespacePrefix: namespacePrefix.optional(),
  containerTagPrefix: namespacePrefix.optional(),
  autoSearch: z
    .object({
      enabled: z.boolean().default(true),
    })
    .default({ enabled: true }),
  profileContext: z
    .object({
      timeZone: z
        .string()
        .max(64)
        .refine(isTimeZone, "Must be a valid IANA time zone.")
        .default("UTC"),
    })
    .default({ timeZone: "UTC" }),
  capture: z
    .object({
      enabled: z.boolean().default(true),
      supportingContext: z.string().max(1_500).optional(),
      entityContext: z.string().max(1_500).optional(),
      taskType: z.enum(["memory", "superrag"]).default("memory"),
      dreaming: z.enum(["instant", "dynamic"]).default("dynamic"),
      metadata: z.record(z.string(), metadataValue).default({}),
    })
    .default({
      enabled: true,
      taskType: "memory",
      dreaming: "dynamic",
      metadata: {},
    }),
});

export type SupermemoryMetadataValue = string | number | boolean | readonly string[];

export interface SupermemoryOptions {
  readonly apiKey: SupermemoryApiKey;
  /** Recall and capture in child sessions (`session.parent`), including a child a person continues with its `taskId`. */
  readonly captureSubagents?: boolean;
  /** Recall and capture in scheduled runs (`session.schedule`); Eve has no other headless session kind. */
  readonly captureHeadless?: boolean;
  readonly namespacePrefix?: string;
  /** @deprecated Use `namespacePrefix`. */
  readonly containerTagPrefix?: string;
  readonly autoSearch?: {
    readonly enabled?: boolean;
  };
  readonly profileContext?: {
    readonly timeZone?: string;
  };
  readonly capture?: {
    readonly enabled?: boolean;
    readonly supportingContext?: string;
    readonly entityContext?: string;
    readonly taskType?: "memory" | "superrag";
    readonly dreaming?: "instant" | "dynamic";
    readonly metadata?: Readonly<Record<string, SupermemoryMetadataValue>>;
  };
}

export interface SupermemoryConfig {
  readonly apiKey: SupermemoryApiKey;
  readonly captureSubagents: boolean;
  readonly captureHeadless: boolean;
  readonly namespacePrefix: string;
  readonly autoSearch: {
    readonly enabled: boolean;
  };
  readonly profileContext: {
    readonly timeZone: string;
  };
  readonly capture: {
    readonly enabled: boolean;
    readonly supportingContext?: string;
    readonly entityContext?: string;
    readonly taskType: "memory" | "superrag";
    readonly dreaming: "instant" | "dynamic";
    readonly metadata: Readonly<Record<string, SupermemoryMetadataValue>>;
  };
}

export function resolveOptions(options: SupermemoryOptions): SupermemoryConfig {
  const { containerTagPrefix, namespacePrefix, ...config } = optionsSchema
    .refine(
      (parsed) =>
        parsed.namespacePrefix === undefined ||
        parsed.containerTagPrefix === undefined ||
        parsed.namespacePrefix === parsed.containerTagPrefix,
      {
        message: "namespacePrefix and containerTagPrefix differ; pass only namespacePrefix.",
        path: ["namespacePrefix"],
      },
    )
    .parse(options);
  if (containerTagPrefix !== undefined && !containerTagPrefixWarned) {
    containerTagPrefixWarned = true;
    console.warn("[@supermemory/eve] containerTagPrefix is deprecated, use namespacePrefix");
  }

  return { ...config, namespacePrefix: namespacePrefix ?? containerTagPrefix ?? "eve_agent" };
}
