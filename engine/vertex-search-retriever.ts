/**
 * Layer C Vertex AI Search (Discovery Engine) Live Evidence Adapter.
 *
 * Enforces the TwinGlass 4-stage Primary-Source Provenance Chain over
 * `discoveryengine.googleapis.com/v1/.../servingConfigs/...:search`:
 * 1. Requests extractive segments/answers ONLY (`snippetSpec.returnSnippet = false`, no `summarySpec`).
 * 2. Extracts strictly verbatim `extractive_segments[].content` / `extractive_answers[].content` spans
 *    (skipping generative summaries and non-verbatim snippets).
 * 3. Binds canonical `primaryDoc` (`gs://...` or source URI), structural `locator`, and cryptographic
 *    or storage version `sourceDigest`.
 * 4. Requires an explicit caller `deriveInterpretation(hit, queryCharge)` callback and rejects
 *    tautological self-paraphrases (`derivedInterpretation == literalQuote`).
 */

import { createHash } from "node:crypto";
import {
  LiveEvidenceRetriever,
  validateProvenanceChain,
  type EmpiricalEvidence,
  type EvidenceRetriever,
  type LiveEvidenceFetch,
} from "./presuppositional-rag.ts";

export const DEFAULT_VERTEX_SEARCH_PROJECT = "1079017551376";
export const DEFAULT_VERTEX_SEARCH_QUOTA_PROJECT = "gen-lang-client-0934625583";
export const DEFAULT_VERTEX_SEARCH_LOCATION = "global";
export const DEFAULT_VERTEX_SEARCH_COLLECTION = "default_collection";
export const DEFAULT_VERTEX_SEARCH_ENGINE_ID = "sovereign-prism-engine";
export const DEFAULT_VERTEX_SEARCH_DATA_STORE_ID = "sovereign-knowledge-store";
export const DEFAULT_VERTEX_SEARCH_SERVING_CONFIG_ID = "default_search";

export const DEFAULT_VERTEX_SEARCH_SERVING_CONFIG =
  "projects/1079017551376/locations/global/collections/default_collection/engines/sovereign-prism-engine/servingConfigs/default_search";

export type VertexExtractiveItemWire = {
  content?: string;
  pageIdentifier?: string | number;
  page_identifier?: string | number;
  pageNumber?: string | number;
  page_number?: string | number;
  relevanceScore?: number;
  relevance_score?: number;
  section?: string;
  heading?: string;
  ancestorHeading?: string | string[];
  ancestor_heading?: string | string[];
  locator?: string;
  chunkId?: string;
  chunk_id?: string;
  byteStart?: number;
  byte_start?: number;
  byteEnd?: number;
  byte_end?: number;
  lineStart?: number;
  line_start?: number;
  lineEnd?: number;
  line_end?: number;
  isVerbatim?: boolean;
  is_verbatim?: boolean;
  verbatim?: boolean;
  generative?: boolean;
  isGenerative?: boolean;
  is_generative?: boolean;
  summary?: boolean;
  isSummary?: boolean;
  is_summary?: boolean;
  type?: string;
  extractionType?: string;
};

export type VertexDocumentWire = {
  id?: string;
  name?: string;
  content?: {
    uri?: string;
    mimeType?: string;
    rawBytes?: string;
  };
  structData?: Record<string, unknown>;
  struct_data?: Record<string, unknown>;
  derivedStructData?: Record<string, unknown>;
  derived_struct_data?: Record<string, unknown>;
};

export type VertexSearchResultWire = {
  id?: string;
  document?: VertexDocumentWire;
  modelScores?: Record<string, { values?: number[] }>;
  model_scores?: Record<string, { values?: number[] }>;
};

export type VertexSearchResponse = {
  results?: VertexSearchResultWire[];
  summary?: {
    summaryText?: string;
    summary_text?: string;
  };
  totalSize?: number;
  nextPageToken?: string;
};

export type VertexSearchRequestBody = {
  query: string;
  pageSize: number;
  filter?: string;
  contentSearchSpec: {
    extractiveContentSpec: {
      maxExtractiveSegmentCount: number;
      maxExtractiveAnswerCount: number;
      returnExtractiveSegmentScore: boolean;
    };
    snippetSpec: {
      returnSnippet: false;
    };
  };
};

export type VertexSearchRestRequest = {
  url: string;
  servingConfig: string;
  headers: Record<string, string>;
  body: VertexSearchRequestBody;
};

export type VertexSearchTransport = (
  request: VertexSearchRestRequest,
) => Promise<VertexSearchResponse> | VertexSearchResponse;

export type VertexFetchLike = (
  url: string,
  init?: {
    method?: string;
    headers?: Record<string, string>;
    body?: string;
  },
) => Promise<{
  ok: boolean;
  status: number;
  statusText?: string;
  json(): Promise<unknown>;
  text(): Promise<string>;
}>;

export type VertexExtractionKind = "extractive_segment" | "extractive_answer";

export type VertexDigestKind =
  | "sha256"
  | "etag"
  | "crc32c"
  | "generation"
  | "span_sha256";

export type VertexSearchHit = {
  sourceId: string;
  documentId: string;
  documentName?: string;
  primaryDoc: string;
  title?: string;
  literalQuote: string;
  locator: string;
  sourceDigest: string;
  digestKind: VertexDigestKind;
  extractionKind: VertexExtractionKind;
  relevanceScore: number;
  exactSpanMatch?: boolean;
  structData?: Record<string, unknown>;
};

export type VertexSearchInterpretation = (
  hit: VertexSearchHit,
  queryCharge: string,
) => string;

export type VertexSearchOptions = {
  servingConfig?: string;
  projectId?: string;
  location?: string;
  collection?: string;
  engineId?: string;
  dataStoreId?: string;
  servingConfigId?: string;
  apiEndpoint?: string;
  quotaProjectId?: string;
  pageSize?: number;
  maxResults?: number;
  maxExtractiveSegmentCount?: number;
  maxExtractiveAnswerCount?: number;
  returnExtractiveSegmentScore?: boolean;
  filter?: string;
  requireGcsUri?: boolean;
  requireUpstreamDigest?: boolean;
  sourceArtifacts?: Record<string, string>;
  searchTransport?: VertexSearchTransport;
  fetchImpl?: VertexFetchLike;
  accessToken?: string;
  getAccessToken?: () => Promise<string> | string;
  deriveInterpretation?: VertexSearchInterpretation;
};

const RESOURCE_SEG = "(?!\\.\\.?(?:\\/|$))[A-Za-z0-9][A-Za-z0-9._-]*";
const SERVING_CONFIG_RE = new RegExp(
  `^projects\\/${RESOURCE_SEG}\\/locations\\/${RESOURCE_SEG}\\/(?:collections\\/${RESOURCE_SEG}\\/)?(?:engines|dataStores)\\/${RESOURCE_SEG}\\/servingConfigs\\/${RESOURCE_SEG}$`,
);

function safeUriDecode(input: string): string {
  if (!/%[0-9A-Fa-f]{2}/.test(input)) return input;
  try {
    return decodeURIComponent(input);
  } catch {
    return input;
  }
}

function iterativeUriDecode(input: string, maxPasses = 5): string {
  let cur = input;
  for (let i = 0; i < maxPasses && /%[0-9A-Fa-f]{2}/.test(cur); i += 1) {
    try {
      const next = decodeURIComponent(cur);
      if (next === cur) break;
      cur = next;
    } catch {
      break;
    }
  }
  return cur;
}

function isValidEndpointBase(rawBase: string): boolean {
  if (/[\u0000-\u001f\u007f\s\\?#@]/.test(rawBase)) return false;
  const decoded = iterativeUriDecode(rawBase);
  if (/[\u0000-\u001f\u007f\s\\?#@]/.test(decoded)) return false;
  const m = decoded.match(/^https?:\/\/([A-Za-z0-9][A-Za-z0-9.-]*(?::\d+)?)(?:\/([A-Za-z0-9._/-]*))?$/i);
  if (!m) return false;
  if (m[2]) {
    const segs = m[2].split("/").filter((s) => s.length > 0);
    if (segs.some((seg) => seg === "." || seg === "..")) return false;
  }
  return true;
}

function asRecord(val: unknown): Record<string, unknown> {
  if (val !== null && typeof val === "object" && !Array.isArray(val)) {
    return val as Record<string, unknown>;
  }
  return {};
}

function asArray(val: unknown): unknown[] {
  return Array.isArray(val) ? val : [];
}

function nonEmptyString(val: unknown): string | null {
  if (typeof val === "string") {
    const t = val.trim();
    return t.length > 0 ? t : null;
  }
  return null;
}

function toFiniteInt(val: unknown): number | null {
  if (typeof val === "number" && Number.isFinite(val)) {
    return Math.trunc(val);
  }
  if (typeof val === "string" && /^-?\d+$/.test(val.trim())) {
    const parsed = Number.parseInt(val.trim(), 10);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

export function resolveVertexSearchServingConfig(options?: VertexSearchOptions): string {
  if (options?.servingConfig !== undefined) {
    const normalized = options.servingConfig
      .trim()
      .replace(/^\/+|\/+$/g, "")
      .replace(/:search$/i, "");
    if (!SERVING_CONFIG_RE.test(normalized)) {
      throw new Error(`Invalid Discovery Engine servingConfig resource path: ${options.servingConfig}`);
    }
    return normalized;
  }

  const project = (options?.projectId ?? DEFAULT_VERTEX_SEARCH_PROJECT).trim();
  const location = (options?.location ?? DEFAULT_VERTEX_SEARCH_LOCATION).trim();
  const collection = (options?.collection ?? DEFAULT_VERTEX_SEARCH_COLLECTION).trim();
  const servingConfigId = (options?.servingConfigId ?? DEFAULT_VERTEX_SEARCH_SERVING_CONFIG_ID).trim();

  if (!project || !location || !collection || !servingConfigId) {
    throw new Error("Invalid Discovery Engine servingConfig component: empty segment");
  }

  const resolved =
    options?.dataStoreId && !options?.engineId
      ? `projects/${project}/locations/${location}/collections/${collection}/dataStores/${options.dataStoreId.trim()}/servingConfigs/${servingConfigId}`
      : `projects/${project}/locations/${location}/collections/${collection}/engines/${(options?.engineId ?? DEFAULT_VERTEX_SEARCH_ENGINE_ID).trim()}/servingConfigs/${servingConfigId}`;

  if (!SERVING_CONFIG_RE.test(resolved)) {
    throw new Error(`Invalid Discovery Engine servingConfig resource path: ${resolved}`);
  }
  return resolved;
}

export function buildVertexSearchEndpoint(options?: VertexSearchOptions): string {
  const servingConfig = resolveVertexSearchServingConfig(options);
  const locMatch = servingConfig.match(/^projects\/[^/]+\/locations\/([^/]+)\//);
  const location = locMatch?.[1] ?? DEFAULT_VERTEX_SEARCH_LOCATION;

  let baseEndpoint: string;
  if (options?.apiEndpoint && options.apiEndpoint.trim().length > 0) {
    baseEndpoint = options.apiEndpoint.trim().replace(/\/+$/, "");
    if (!isValidEndpointBase(baseEndpoint)) {
      throw new Error(`Invalid Discovery Engine apiEndpoint: ${options.apiEndpoint}`);
    }
  } else if (location === "global") {
    baseEndpoint = "https://discoveryengine.googleapis.com";
  } else {
    baseEndpoint = `https://${location}-discoveryengine.googleapis.com`;
  }

  return `${baseEndpoint}/v1/${servingConfig}:search`;
}

export function buildVertexSearchRequestBody(
  queryCharge: string,
  options?: VertexSearchOptions,
): VertexSearchRequestBody {
  const pageSize = options?.pageSize ?? options?.maxResults ?? 10;
  if (!Number.isInteger(pageSize) || pageSize <= 0) {
    throw new RangeError("pageSize must be a positive integer");
  }

  const maxExtractiveSegmentCount = options?.maxExtractiveSegmentCount ?? 3;
  const maxExtractiveAnswerCount = options?.maxExtractiveAnswerCount ?? 1;

  if (
    !Number.isInteger(maxExtractiveSegmentCount) ||
    maxExtractiveSegmentCount < 0 ||
    maxExtractiveSegmentCount > 10
  ) {
    throw new RangeError("maxExtractiveSegmentCount must be an integer between 0 and 10");
  }
  if (
    !Number.isInteger(maxExtractiveAnswerCount) ||
    maxExtractiveAnswerCount < 0 ||
    maxExtractiveAnswerCount > 5
  ) {
    throw new RangeError("maxExtractiveAnswerCount must be an integer between 0 and 5");
  }
  if (maxExtractiveSegmentCount + maxExtractiveAnswerCount <= 0) {
    throw new RangeError(
      "At least one verbatim extractive channel (maxExtractiveSegmentCount or maxExtractiveAnswerCount) must be > 0",
    );
  }

  const returnExtractiveSegmentScore = options?.returnExtractiveSegmentScore ?? true;
  const body: VertexSearchRequestBody = {
    query: queryCharge.trim(),
    pageSize,
    contentSearchSpec: {
      extractiveContentSpec: {
        maxExtractiveSegmentCount,
        maxExtractiveAnswerCount,
        returnExtractiveSegmentScore,
      },
      snippetSpec: {
        returnSnippet: false,
      },
    },
  };

  if (options?.filter && options.filter.trim().length > 0) {
    body.filter = options.filter.trim();
  }
  return body;
}

function stripOuterQuotesAndSentencePunct(s: string): string {
  return s
    .trim()
    .replace(/^["'“”‘’`]+|["'“”‘’`]+$/g, "")
    .trim()
    .replace(/[.;:!?]+$/g, "")
    .trim()
    .replace(/^["'“”‘’`]+|["'“”‘’`]+$/g, "")
    .trim();
}

export function normalizeProvenanceText(input: string): string {
  let cleaned = stripOuterQuotesAndSentencePunct(input.normalize("NFKC"));
  if (/%[0-9A-Fa-f]{2}/.test(cleaned)) {
    cleaned = stripOuterQuotesAndSentencePunct(iterativeUriDecode(cleaned).normalize("NFKC"));
  }
  const collapsed = cleaned.replace(/\s+/g, " ").trim().toLowerCase();
  return /[\p{L}\p{N}]/u.test(collapsed) ? collapsed : "";
}

export function isTautologicalInterpretation(
  literalQuote: string,
  derivedInterpretation: string,
): boolean {
  const qNorm = normalizeProvenanceText(literalQuote);
  const dNorm = normalizeProvenanceText(derivedInterpretation);
  if (!qNorm || !dNorm) return true;
  return qNorm === dNorm;
}

function hasDotTraversalSegment(rawPath: string): boolean {
  const pathOnly = rawPath.split(/[?#]/)[0] ?? "";
  return pathOnly
    .split("/")
    .some((seg) => seg === "." || seg === "..");
}

function isValidDecodedDocUri(decoded: string): boolean {
  if (/[\u0000-\u001f\u007f\\]/.test(decoded)) return false;

  const bucketMatch = decoded.match(/^(?:gs|s3|bq):\/\/([A-Za-z0-9][A-Za-z0-9._-]*)\/(.+)$/i);
  if (bucketMatch) {
    const objPath = bucketMatch[2].trim();
    if (!objPath || objPath.startsWith("/") || hasDotTraversalSegment(objPath)) {
      return false;
    }
    return true;
  }

  const httpMatch = decoded.match(/^https?:\/\/([A-Za-z0-9][A-Za-z0-9.-]*(?::\d+)?)(?:\/(.*))?$/i);
  if (httpMatch) {
    const rest = httpMatch[2] ?? "";
    if (rest && hasDotTraversalSegment(rest)) {
      return false;
    }
    return true;
  }

  const fileMatch = decoded.match(/^file:\/\/(?:localhost)?(\/[^\s?#]+)$/i);
  if (fileMatch) {
    const filePath = fileMatch[1];
    if (hasDotTraversalSegment(filePath)) return false;
    if (
      /^\/(?:etc|proc|sys|root|dev|boot|var\/run|run|opt\/antigravity\/tokens)(?:\/|$)/i.test(
        filePath,
      )
    ) {
      return false;
    }
    return true;
  }

  const urnMatch = decoded.match(/^(?:urn|doi|arxiv):([^\s]+)$/i);
  if (urnMatch) {
    const body = urnMatch[1];
    if (!body || body.startsWith("//") || body.split(/[/:?#]/).some((seg) => seg === "..")) {
      return false;
    }
    return true;
  }

  return false;
}

function normalizeCandidateDocUri(raw: unknown): string | null {
  let str = nonEmptyString(raw);
  if (!str) return null;
  if (
    /^(?:gs|https?|s3|bq|file)(?:%25)*%3A(?:%25)*%2F(?:%25)*%2F/i.test(str) ||
    /^(?:urn|doi|arxiv)(?:%25)*%3A/i.test(str)
  ) {
    str = iterativeUriDecode(str).trim();
  }
  if (/[\u0000-\u001f\u007f\s\\]/.test(str)) {
    return null;
  }
  const decoded = iterativeUriDecode(str);
  if (!isValidDecodedDocUri(decoded)) {
    return null;
  }
  return str;
}

function resolvePrimaryDoc(
  doc: VertexDocumentWire,
  structData: Record<string, unknown>,
  derivedStructData: Record<string, unknown>,
  requireGcsUri = false,
): string | null {
  const candidates: unknown[] = [
    derivedStructData.link,
    derivedStructData.gcs_uri,
    derivedStructData.uri,
    structData.gcs_uri,
    structData.uri,
    structData.source_uri,
    structData.sourceUri,
    structData.primary_doc,
    structData.primaryDoc,
    structData.link,
    doc.content?.uri,
  ];
  const validUris: string[] = [];
  for (const candidate of candidates) {
    const uri = normalizeCandidateDocUri(candidate);
    if (uri) validUris.push(uri);
  }
  if (validUris.length === 0) return null;
  if (requireGcsUri) {
    return validUris.find((u) => u.startsWith("gs://")) ?? null;
  }
  return validUris[0];
}

function resolveHeadingPart(val: unknown): string | null {
  if (Array.isArray(val)) {
    const parts = val
      .map((entry) => nonEmptyString(entry))
      .filter((entry): entry is string => entry !== null);
    return parts.length > 0 ? parts.join(" > ") : null;
  }
  return nonEmptyString(val);
}

function resolvePagePart(val: unknown): string | null {
  if (typeof val === "number" && Number.isFinite(val)) {
    return `p.${val}`;
  }
  const str = nonEmptyString(val);
  if (!str) return null;
  return /^(?:p\.|page\b)/i.test(str) ? str : `p.${str}`;
}

function resolveLocator(
  item: VertexExtractiveItemWire,
  structData: Record<string, unknown>,
  extractionKind: VertexExtractionKind,
  itemIndex: number,
): string {
  const directItemLocator = nonEmptyString(item.locator);
  if (directItemLocator) return directItemLocator;

  const parts: string[] = [];
  const heading = resolveHeadingPart(
    item.ancestorHeading ??
      item.ancestor_heading ??
      item.heading ??
      item.section ??
      structData.ancestor_heading ??
      structData.heading ??
      structData.section,
  );
  if (heading) parts.push(heading);

  const page = resolvePagePart(
    item.pageIdentifier ??
      item.page_identifier ??
      item.pageNumber ??
      item.page_number ??
      structData.page_identifier ??
      structData.page,
  );
  if (page) parts.push(page);

  const lineStart = toFiniteInt(
    item.lineStart ?? item.line_start ?? structData.line_start ?? structData.lineStart,
  );
  if (lineStart !== null) {
    const lineEnd = toFiniteInt(
      item.lineEnd ?? item.line_end ?? structData.line_end ?? structData.lineEnd,
    );
    parts.push(
      lineEnd !== null && lineEnd >= lineStart && lineEnd !== lineStart
        ? `L${lineStart}-L${lineEnd}`
        : `L${lineStart}`,
    );
  }

  const byteStart = toFiniteInt(
    item.byteStart ?? item.byte_start ?? structData.byte_start ?? structData.byteStart,
  );
  if (byteStart !== null) {
    const byteEnd = toFiniteInt(
      item.byteEnd ?? item.byte_end ?? structData.byte_end ?? structData.byteEnd,
    );
    parts.push(
      byteEnd !== null && byteEnd >= byteStart
        ? `bytes:${byteStart}-${byteEnd}`
        : `byte:${byteStart}`,
    );
  }

  if (parts.length > 0) {
    return parts.join("; ");
  }

  const structLocator = nonEmptyString(structData.locator);
  if (structLocator) return structLocator;

  const chunkId = nonEmptyString(item.chunkId ?? item.chunk_id);
  const chunkPrefix = chunkId ? `chunk:${chunkId}; ` : "";
  return `${chunkPrefix}${extractionKind}[${itemIndex}]`;
}

function lookupSourceArtifact(
  sourceArtifacts: Record<string, string> | undefined,
  primaryDoc: string,
): string | undefined {
  if (!sourceArtifacts || typeof sourceArtifacts !== "object") return undefined;
  if (Object.prototype.hasOwnProperty.call(sourceArtifacts, primaryDoc)) {
    const exact = sourceArtifacts[primaryDoc];
    if (typeof exact === "string") return exact;
  }
  const decoded = iterativeUriDecode(primaryDoc);
  if (decoded !== primaryDoc && Object.prototype.hasOwnProperty.call(sourceArtifacts, decoded)) {
    const decHit = sourceArtifacts[decoded];
    if (typeof decHit === "string") return decHit;
  }
  const singleDecoded = safeUriDecode(primaryDoc);
  if (
    singleDecoded !== primaryDoc &&
    singleDecoded !== decoded &&
    Object.prototype.hasOwnProperty.call(sourceArtifacts, singleDecoded)
  ) {
    const singleHit = sourceArtifacts[singleDecoded];
    if (typeof singleHit === "string") return singleHit;
  }
  try {
    const encoded = encodeURI(decoded);
    if (encoded !== primaryDoc && Object.prototype.hasOwnProperty.call(sourceArtifacts, encoded)) {
      const encHit = sourceArtifacts[encoded];
      if (typeof encHit === "string") return encHit;
    }
  } catch {
    // Ignore malformed URI sequences
  }
  return undefined;
}

function decodeStrictBase64(raw: string): Buffer | null {
  const compact = raw.replace(/\s+/g, "");
  if (!compact || compact.length % 4 === 1) return null;
  if (!/^(?:[A-Za-z0-9+/]+|[A-Za-z0-9_-]+)(?:={0,2})$/.test(compact)) {
    return null;
  }
  const buf = Buffer.from(compact, "base64");
  return buf.length > 0 ? buf : null;
}

function resolveRawArtifact(
  primaryDoc: string,
  doc: VertexDocumentWire,
  structData: Record<string, unknown>,
  options?: VertexSearchOptions,
): { text: string; bytes: Buffer } | null {
  const fromMap = lookupSourceArtifact(options?.sourceArtifacts, primaryDoc);
  if (typeof fromMap === "string") {
    return { text: fromMap, bytes: Buffer.from(fromMap, "utf8") };
  }
  if (typeof structData.raw_content === "string") {
    return {
      text: structData.raw_content,
      bytes: Buffer.from(structData.raw_content, "utf8"),
    };
  }
  if (typeof doc.content?.rawBytes === "string" && doc.content.rawBytes.trim().length > 0) {
    const bytes = decodeStrictBase64(doc.content.rawBytes);
    if (bytes) {
      return { text: bytes.toString("utf8"), bytes };
    }
  }
  return null;
}

function resolveSourceDigest(
  primaryDoc: string,
  locator: string,
  literalQuote: string,
  rawArtifact: { text: string; bytes: Buffer } | null,
  structData: Record<string, unknown>,
  derivedStructData: Record<string, unknown>,
  options?: VertexSearchOptions,
): { sourceDigest: string; digestKind: VertexDigestKind } | null {
  const explicitDigestCandidates: unknown[] = [
    structData.sha256,
    derivedStructData.sha256,
    structData.content_sha256,
    structData.source_digest,
    structData.sourceDigest,
    derivedStructData.source_digest,
    derivedStructData.sourceDigest,
  ];
  for (const candidate of explicitDigestCandidates) {
    const str = nonEmptyString(candidate);
    if (!str) continue;
    const shaMatch = str.match(/^(?:sha256:)?([0-9a-fA-F]{64})$/i);
    if (shaMatch) {
      return { sourceDigest: shaMatch[1].toLowerCase(), digestKind: "sha256" };
    }
    if (str.startsWith("etag:")) {
      return { sourceDigest: str, digestKind: "etag" };
    }
    if (str.startsWith("crc32c:")) {
      return { sourceDigest: str, digestKind: "crc32c" };
    }
    if (str.startsWith("generation:")) {
      return { sourceDigest: str, digestKind: "generation" };
    }
    if (str.startsWith("span-sha256:")) {
      return { sourceDigest: str, digestKind: "span_sha256" };
    }
    return { sourceDigest: str, digestKind: "etag" };
  }

  if (rawArtifact) {
    const hex = createHash("sha256").update(rawArtifact.bytes).digest("hex");
    return { sourceDigest: hex, digestKind: "sha256" };
  }

  const etagRaw = nonEmptyString(
    structData.etag ?? derivedStructData.etag ?? structData.gcs_etag,
  );
  if (etagRaw) {
    if (etagRaw.startsWith("etag:")) {
      return { sourceDigest: etagRaw, digestKind: "etag" };
    }
    const clean = etagRaw.replace(/^W\//i, "").replace(/^"+|"+$/g, "").trim();
    if (clean) {
      return { sourceDigest: `etag:${clean}`, digestKind: "etag" };
    }
  }

  const crcRaw = nonEmptyString(
    structData.crc32c ?? derivedStructData.crc32c ?? structData.gcs_crc32c,
  );
  if (crcRaw) {
    return {
      sourceDigest: crcRaw.startsWith("crc32c:") ? crcRaw : `crc32c:${crcRaw}`,
      digestKind: "crc32c",
    };
  }

  const genVal =
    structData.generation ?? derivedStructData.generation ?? structData.gcs_generation;
  const genStr =
    typeof genVal === "number" && Number.isFinite(genVal)
      ? String(Math.trunc(genVal))
      : nonEmptyString(genVal);
  if (genStr) {
    return {
      sourceDigest: genStr.startsWith("generation:") ? genStr : `generation:${genStr}`,
      digestKind: "generation",
    };
  }

  if (options?.requireUpstreamDigest === true) {
    return null;
  }

  const spanHex = createHash("sha256")
    .update(`${primaryDoc}\0${locator}\0${literalQuote}`, "utf8")
    .digest("hex");
  return {
    sourceDigest: `span-sha256:${spanHex}`,
    digestKind: "span_sha256",
  };
}

function resolveRelevanceScore(
  item: VertexExtractiveItemWire,
  result: VertexSearchResultWire,
  structData: Record<string, unknown>,
  resultIndex: number,
  emittedForDoc: number,
): number {
  const candidates: unknown[] = [
    item.relevanceScore,
    item.relevance_score,
    result.modelScores?.relevance_score?.values?.[0],
    result.model_scores?.relevance_score?.values?.[0],
    structData.relevance_score,
  ];
  for (const c of candidates) {
    if (typeof c === "number" && Number.isFinite(c)) {
      const normalized = c < 0 ? (c + 1) / 2 : c;
      return Math.max(0, Math.min(1, Number(normalized.toFixed(6))));
    }
  }
  return Number(Math.max(0.01, 1 - resultIndex * 0.05 - emittedForDoc * 0.01).toFixed(6));
}

function isNonVerbatimItem(item: VertexExtractiveItemWire): boolean {
  if (
    item.isVerbatim === false ||
    item.is_verbatim === false ||
    item.verbatim === false ||
    item.generative === true ||
    item.isGenerative === true ||
    item.is_generative === true ||
    item.summary === true ||
    item.isSummary === true ||
    item.is_summary === true
  ) {
    return true;
  }
  if (
    typeof item.type === "string" &&
    /^(?:summary|snippet|generative)$/i.test(item.type.trim())
  ) {
    return true;
  }
  if (
    typeof item.extractionType === "string" &&
    /^(?:summary|snippet|generative)$/i.test(item.extractionType.trim())
  ) {
    return true;
  }
  return false;
}

export function extractVertexSearchHits(
  response: VertexSearchResponse,
  options?: VertexSearchOptions,
): VertexSearchHit[] {
  if (!response || typeof response !== "object" || Array.isArray(response)) {
    return [];
  }
  const results = Array.isArray(response.results) ? response.results : [];
  const maxResults = options?.maxResults ?? options?.pageSize ?? 10;
  const hits: VertexSearchHit[] = [];

  for (let resultIndex = 0; resultIndex < results.length; resultIndex += 1) {
    if (hits.length >= maxResults) break;
    const result = results[resultIndex];
    if (!result || typeof result !== "object" || Array.isArray(result)) continue;

    const doc = result.document;
    if (!doc || typeof doc !== "object" || Array.isArray(doc)) continue;

    const structData = asRecord(doc.structData ?? doc.struct_data);
    const derivedStructData = asRecord(doc.derivedStructData ?? doc.derived_struct_data);

    const primaryDoc = resolvePrimaryDoc(
      doc,
      structData,
      derivedStructData,
      options?.requireGcsUri === true,
    );
    if (!primaryDoc) continue;

    const segments = asArray(
      derivedStructData.extractive_segments ?? derivedStructData.extractiveSegments,
    );
    const answers = asArray(
      derivedStructData.extractive_answers ?? derivedStructData.extractiveAnswers,
    );
    if (segments.length === 0 && answers.length === 0) {
      continue;
    }

    const rawArtifact = resolveRawArtifact(primaryDoc, doc, structData, options);

    const docNameTail = nonEmptyString(doc.name)?.split("/").filter(Boolean).pop() ?? null;
    const documentId =
      nonEmptyString(doc.id) ??
      nonEmptyString(result.id) ??
      docNameTail ??
      createHash("sha256").update(primaryDoc, "utf8").digest("hex").slice(0, 16);

    const baseSourceId =
      nonEmptyString(structData.ssrl_id) ??
      nonEmptyString(structData.source_id) ??
      nonEmptyString(structData.sourceId) ??
      `VERTEX-${documentId}`;

    const title = nonEmptyString(derivedStructData.title ?? structData.title) ?? undefined;
    const documentName = nonEmptyString(doc.name) ?? undefined;

    const taggedItems: {
      raw: unknown;
      extractionKind: VertexExtractionKind;
      itemIndex: number;
    }[] = [
      ...segments.map((raw, itemIndex) => ({
        raw,
        extractionKind: "extractive_segment" as const,
        itemIndex,
      })),
      ...answers.map((raw, itemIndex) => ({
        raw,
        extractionKind: "extractive_answer" as const,
        itemIndex,
      })),
    ];

    const seenQuotes = new Set<string>();
    let emittedForDoc = 0;

    for (const entry of taggedItems) {
      if (hits.length >= maxResults) break;
      if (!entry.raw || typeof entry.raw !== "object" || Array.isArray(entry.raw)) {
        continue;
      }
      const item = entry.raw as VertexExtractiveItemWire;
      if (isNonVerbatimItem(item)) {
        continue;
      }
      if (typeof item.content !== "string") continue;
      const literalQuote = item.content.trim();
      if (!literalQuote || !normalizeProvenanceText(literalQuote)) continue;
      if (seenQuotes.has(literalQuote)) continue;

      let exactSpanMatch: boolean | undefined;
      if (rawArtifact) {
        if (!rawArtifact.text.includes(literalQuote)) {
          continue;
        }
        exactSpanMatch = true;
      }

      const locator = resolveLocator(item, structData, entry.extractionKind, entry.itemIndex);
      const digestInfo = resolveSourceDigest(
        primaryDoc,
        locator,
        literalQuote,
        rawArtifact,
        structData,
        derivedStructData,
        options,
      );
      if (!digestInfo) continue;

      seenQuotes.add(literalQuote);
      const sourceId =
        emittedForDoc === 0 ? baseSourceId : `${baseSourceId}#${emittedForDoc + 1}`;
      const relevanceScore = resolveRelevanceScore(
        item,
        result,
        structData,
        resultIndex,
        emittedForDoc,
      );
      emittedForDoc += 1;

      hits.push({
        sourceId,
        documentId,
        ...(documentName !== undefined ? { documentName } : {}),
        primaryDoc,
        ...(title !== undefined ? { title } : {}),
        literalQuote,
        locator,
        sourceDigest: digestInfo.sourceDigest,
        digestKind: digestInfo.digestKind,
        extractionKind: entry.extractionKind,
        relevanceScore,
        ...(exactSpanMatch !== undefined ? { exactSpanMatch } : {}),
        ...(Object.keys(structData).length > 0 ? { structData } : {}),
      });
    }
  }

  return hits;
}

function resolveQuotaProject(servingConfig: string, options?: VertexSearchOptions): string {
  if (options?.quotaProjectId !== undefined) {
    return options.quotaProjectId.trim();
  }
  const projMatch = servingConfig.match(/^projects\/([^/]+)\//);
  const project = projMatch?.[1] ?? DEFAULT_VERTEX_SEARCH_PROJECT;
  if (
    project === DEFAULT_VERTEX_SEARCH_PROJECT ||
    project === DEFAULT_VERTEX_SEARCH_QUOTA_PROJECT
  ) {
    return DEFAULT_VERTEX_SEARCH_QUOTA_PROJECT;
  }
  return project;
}

async function resolveOptionalToken(options?: VertexSearchOptions): Promise<string> {
  if (options?.accessToken && options.accessToken.trim().length > 0) {
    return options.accessToken.trim();
  }
  if (typeof options?.getAccessToken === "function") {
    const tok = await options.getAccessToken();
    if (typeof tok === "string" && tok.trim().length > 0) {
      return tok.trim();
    }
  }
  return "";
}

async function executeVertexSearchRequest(
  queryCharge: string,
  options?: VertexSearchOptions,
): Promise<VertexSearchResponse> {
  if (!queryCharge || queryCharge.trim().length === 0) {
    return { results: [] };
  }

  const servingConfig = resolveVertexSearchServingConfig(options);
  const url = buildVertexSearchEndpoint(options);
  const body = buildVertexSearchRequestBody(queryCharge, options);
  const quotaProject = resolveQuotaProject(servingConfig, options);

  if (options?.searchTransport !== undefined) {
    if (typeof options.searchTransport !== "function") {
      throw new TypeError("searchTransport must be a function when provided");
    }
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (quotaProject) {
      headers["X-Goog-User-Project"] = quotaProject;
    }
    const optToken = await resolveOptionalToken(options);
    if (optToken) {
      headers.Authorization = `Bearer ${optToken}`;
    }
    return await options.searchTransport({
      url,
      servingConfig,
      headers,
      body,
    });
  }

  const fetchFn = options?.fetchImpl ?? (globalThis.fetch as VertexFetchLike | undefined);
  if (typeof fetchFn !== "function") {
    throw new Error("No global fetch or fetchImpl available for Vertex AI Search");
  }

  const explicitToken = await resolveOptionalToken(options);
  const envToken = (
    process.env.VERTEX_SEARCH_ACCESS_TOKEN ||
    process.env.CLOUDSDK_AUTH_ACCESS_TOKEN ||
    process.env.GOOGLE_OAUTH_ACCESS_TOKEN ||
    ""
  ).trim();
  const token = explicitToken || envToken;
  if (!token) {
    throw new Error(
      "Vertex AI Search live retrieval requires an access token (pass accessToken, getAccessToken, searchTransport, or set CLOUDSDK_AUTH_ACCESS_TOKEN)",
    );
  }

  const headers: Record<string, string> = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
  if (quotaProject) {
    headers["X-Goog-User-Project"] = quotaProject;
  }

  const res = await fetchFn(url, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    let errText = "";
    try {
      if (typeof res.text === "function") {
        errText = (await res.text()).slice(0, 500);
      }
    } catch {
      errText = res.statusText ?? "";
    }
    throw new Error(`Vertex AI Search request failed with HTTP ${res.status}: ${errText}`);
  }
  let parsed: unknown;
  try {
    if (typeof res.json === "function") {
      parsed = await res.json();
    } else if (typeof res.text === "function") {
      parsed = JSON.parse(await res.text());
    } else {
      throw new Error("Response object exposes neither json() nor text()");
    }
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    throw new Error(`Vertex AI Search returned malformed JSON response: ${detail}`, {
      cause: err,
    });
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("Vertex AI Search returned malformed JSON response: expected top-level JSON object");
  }
  return parsed as VertexSearchResponse;
}

export async function searchVertexCorpus(
  queryCharge: string,
  options?: VertexSearchOptions,
): Promise<VertexSearchHit[]> {
  if (!queryCharge || queryCharge.trim().length === 0) {
    return [];
  }
  const response = await executeVertexSearchRequest(queryCharge, options);
  return extractVertexSearchHits(response, options);
}

export function adaptVertexSearchResponse(
  response: VertexSearchResponse,
  queryCharge: string,
  deriveInterpretation: VertexSearchInterpretation,
  options?: VertexSearchOptions,
): EmpiricalEvidence[] {
  if (typeof deriveInterpretation !== "function") {
    throw new TypeError(
      "Vertex AI Search live retrieval requires an explicit deriveInterpretation(hit, queryCharge) function",
    );
  }
  const servingConfig = resolveVertexSearchServingConfig(options);
  const hits = extractVertexSearchHits(response, options);
  const out: EmpiricalEvidence[] = [];

  for (const hit of hits) {
    const rawDerived = deriveInterpretation(hit, queryCharge);
    if (typeof rawDerived !== "string") continue;
    const derivedInterpretation = rawDerived.trim();
    if (!derivedInterpretation) continue;
    if (isTautologicalInterpretation(hit.literalQuote, derivedInterpretation)) {
      continue;
    }

    const customCtx = nonEmptyString(hit.structData?.empirical_context);
    const empiricalContext = customCtx
      ? `${customCtx} [Vertex AI Search ${hit.extractionKind}; locator=${hit.locator}; digest=${hit.sourceDigest}]`
      : `Vertex AI Search (${servingConfig}) verbatim ${hit.extractionKind}${
          hit.title ? ` from "${hit.title}"` : ""
        }; locator=${hit.locator}; digest=${hit.sourceDigest}.`;

    const item: EmpiricalEvidence = {
      sourceId: hit.sourceId,
      provenance: {
        primaryDoc: hit.primaryDoc,
        literalQuote: hit.literalQuote,
        empiricalContext,
        derivedInterpretation,
        locator: hit.locator,
        sourceDigest: hit.sourceDigest,
        ...(hit.exactSpanMatch !== undefined ? { exactSpanMatch: hit.exactSpanMatch } : {}),
      },
      relevanceScore: hit.relevanceScore,
    };

    if (validateProvenanceChain(item, lookupSourceArtifact(options?.sourceArtifacts, hit.primaryDoc))) {
      out.push(item);
    }
  }

  return out;
}

export function makeVertexSearchLiveFetch(
  options: VertexSearchOptions = {},
  deriveInterpretation?: VertexSearchInterpretation,
): LiveEvidenceFetch {
  if (options === null || typeof options !== "object" || Array.isArray(options)) {
    throw new TypeError("VertexSearchOptions must be an object");
  }
  const hasExplicitSecondArg = arguments.length >= 2;
  const resolvedInterpret = hasExplicitSecondArg
    ? deriveInterpretation
    : options.deriveInterpretation;
  if (typeof resolvedInterpret !== "function") {
    throw new TypeError(
      "Vertex AI Search live retrieval requires an explicit deriveInterpretation(hit, queryCharge) function",
    );
  }

  resolveVertexSearchServingConfig(options);
  buildVertexSearchRequestBody("preflight", options);

  return async (queryCharge: string): Promise<EmpiricalEvidence[]> => {
    if (!queryCharge || !queryCharge.trim()) {
      return [];
    }
    const response = await executeVertexSearchRequest(queryCharge, options);
    return adaptVertexSearchResponse(response, queryCharge, resolvedInterpret, options);
  };
}

export class VertexSearchEvidenceAdapter
  extends LiveEvidenceRetriever
  implements EvidenceRetriever
{
  readonly servingConfig: string;
  readonly endpointUrl: string;

  constructor(
    options: VertexSearchOptions = {},
    deriveInterpretation?: VertexSearchInterpretation,
  ) {
    const fetcher =
      arguments.length >= 2
        ? makeVertexSearchLiveFetch(options, deriveInterpretation)
        : makeVertexSearchLiveFetch(options);
    super(fetcher);
    this.servingConfig = resolveVertexSearchServingConfig(options);
    this.endpointUrl = buildVertexSearchEndpoint(options);
  }
}
