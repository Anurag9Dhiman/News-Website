export type SourceKind = "rss" | "gdelt" | "hn" | "reddit" | "x" | "newsroom";

export interface SourceConfig {
  id: string;
  kind: SourceKind;
  name: string;
  url?: string;
  /** Editorial weight: ranking prior and tie-break for which headline leads. */
  weight?: number;
  enabled?: boolean;
  config?: Record<string, unknown>;
}

export interface RawItem {
  sourceId: string;
  kind: "article" | "post";
  url: string;
  title?: string;
  lede?: string;
  author?: string;
  publisher?: string;
  imageUrl?: string;
  publishedAt?: Date;
  lang?: string;
  social?: Record<string, number | string>;
  raw?: Record<string, unknown>;
}

export interface AdapterResult {
  sourceId: string;
  ok: boolean;
  items: RawItem[];
  latencyMs: number;
  error?: string;
}

export interface Adapter {
  id: string;
  fetch(source: SourceConfig): Promise<RawItem[]>;
}
