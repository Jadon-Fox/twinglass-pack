import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  DEFAULT_VERTEX_SEARCH_SERVING_CONFIG,
  VertexSearchEvidenceAdapter,
  adaptVertexSearchResponse,
  buildVertexSearchEndpoint,
  buildVertexSearchRequestBody,
  extractVertexSearchHits,
  isTautologicalInterpretation,
  makeVertexSearchLiveFetch,
  normalizeProvenanceText,
  resolveVertexSearchServingConfig,
  searchVertexCorpus,
  type VertexSearchInterpretation,
  type VertexSearchResponse,
  type VertexSearchRestRequest,
} from "./vertex-search-retriever.ts";
import {
  LiveEvidenceRetriever,
  PRESUPPOSITIONAL_GLOSSARY,
  assertLiveRetriever,
  buildResearchNode,
  checkSemanticIntegrity,
  evaluateTriStateExitGate,
  executeTetrahedralCritique,
  generateCompetingMechanisms,
  validateProvenanceChain,
} from "./presuppositional-rag.ts";

const SCRIPTS_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "..", "scripts");

test("T01: default resource & endpoint resolution for global, regional, datastore, and malformed paths", () => {
  assert.equal(
    resolveVertexSearchServingConfig(),
    DEFAULT_VERTEX_SEARCH_SERVING_CONFIG,
  );
  assert.equal(
    buildVertexSearchEndpoint(),
    `https://discoveryengine.googleapis.com/v1/${DEFAULT_VERTEX_SEARCH_SERVING_CONFIG}:search`,
  );

  const regionalUrl = buildVertexSearchEndpoint({
    projectId: "1079017551376",
    location: "us",
    dataStoreId: "mercs-ssrl-bq-store",
  });
  assert.equal(
    regionalUrl,
    "https://us-discoveryengine.googleapis.com/v1/projects/1079017551376/locations/us/collections/default_collection/dataStores/mercs-ssrl-bq-store/servingConfigs/default_search:search",
  );

  assert.equal(
    resolveVertexSearchServingConfig({
      servingConfig: `/${DEFAULT_VERTEX_SEARCH_SERVING_CONFIG}:search`,
    }),
    DEFAULT_VERTEX_SEARCH_SERVING_CONFIG,
  );

  assert.throws(
    () => resolveVertexSearchServingConfig({ servingConfig: "projects/bad-path-only" }),
    /Invalid Discovery Engine servingConfig resource path/,
  );
});

test("T02: :search request body enforces extractiveContentSpec, disables snippets, and omits summarySpec", () => {
  const body = buildVertexSearchRequestBody("Presuppositional w != R lock", {
    pageSize: 5,
    filter: 'domain: ANY("HSVE")',
  });
  assert.equal(body.query, "Presuppositional w != R lock");
  assert.equal(body.pageSize, 5);
  assert.equal(body.filter, 'domain: ANY("HSVE")');
  assert.deepEqual(body.contentSearchSpec.extractiveContentSpec, {
    maxExtractiveSegmentCount: 3,
    maxExtractiveAnswerCount: 1,
    returnExtractiveSegmentScore: true,
  });
  assert.equal(body.contentSearchSpec.snippetSpec.returnSnippet, false);
  assert.equal("summarySpec" in body.contentSearchSpec, false);

  assert.throws(
    () =>
      buildVertexSearchRequestBody("query", {
        maxExtractiveSegmentCount: 0,
        maxExtractiveAnswerCount: 0,
      }),
    RangeError,
  );
  assert.throws(
    () => buildVertexSearchRequestBody("query", { pageSize: 0 }),
    RangeError,
  );
});

test("T03: missing or non-function deriveInterpretation throws TypeError synchronously", () => {
  assert.throws(
    () => makeVertexSearchLiveFetch({}),
    {
      name: "TypeError",
      message: /explicit deriveInterpretation/,
    },
  );
  assert.throws(
    () => makeVertexSearchLiveFetch({}, undefined),
    {
      name: "TypeError",
      message: /explicit deriveInterpretation/,
    },
  );
  const badFn = "not-a-function" as unknown as VertexSearchInterpretation;
  assert.throws(
    () => makeVertexSearchLiveFetch({}, badFn),
    {
      name: "TypeError",
      message: /explicit deriveInterpretation/,
    },
  );
  assert.throws(
    () => new VertexSearchEvidenceAdapter({}),
    {
      name: "TypeError",
      message: /explicit deriveInterpretation/,
    },
  );
});

test("T04: happy path end-to-end through VertexSearchEvidenceAdapter into Twin-Lattice research cycle", async () => {
  const sha = "e433f6c0a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c";
  const mockResponse: VertexSearchResponse = {
    results: [
      {
        id: "res-42",
        document: {
          id: "doc-42",
          structData: {
            ssrl_id: "SSRL-00042",
            sha256: sha,
          },
          derivedStructData: {
            link: "gs://sovereign-node-vault/knowledge-corpus/repos/PRESUPPOSITIONAL_RAG.md",
            title: "PRESUPPOSITIONAL_RAG",
            extractive_segments: [
              {
                content:
                  "Neuron groups assemble into all-to-all connected cliques forming up to 11-dimensional geometric simplicial complexes.",
                pageIdentifier: "4",
                ancestorHeading: ["2. Three Epistemic Layers", "Layer C"],
                relevanceScore: 0.96,
              },
            ],
            extractive_answers: [
              {
                // Duplicate of segment[0]: must be deduplicated
                content:
                  "Neuron groups assemble into all-to-all connected cliques forming up to 11-dimensional geometric simplicial complexes.",
                pageIdentifier: "4",
              },
              {
                content:
                  "Every material word in a definition acts via comparative pointing toward the referent and eliminative constraint.",
                pageIdentifier: "5",
              },
            ],
          },
        },
      },
    ],
  };

  let capturedReq: VertexSearchRestRequest | null = null;
  const adapter = new VertexSearchEvidenceAdapter(
    {
      searchTransport: (req) => {
        capturedReq = req;
        return mockResponse;
      },
    },
    (hit, queryCharge) =>
      `Causal interpretation for "${queryCharge}" anchored at ${hit.locator} (${hit.extractionKind}).`,
  );

  assert.equal(adapter.mode, "live");
  assert.doesNotThrow(() => assertLiveRetriever(adapter));
  assert.equal(adapter.servingConfig, DEFAULT_VERTEX_SEARCH_SERVING_CONFIG);

  const evidence = await adapter.fetchPrimaryEvidence("11D simplicial cliques under w != R");
  assert.ok(capturedReq !== null);
  assert.equal(evidence.length, 2);
  assert.deepEqual(
    evidence.map((e) => e.sourceId),
    ["SSRL-00042", "SSRL-00042#2"],
  );
  assert.equal(
    evidence[0].provenance.primaryDoc,
    "gs://sovereign-node-vault/knowledge-corpus/repos/PRESUPPOSITIONAL_RAG.md",
  );
  assert.equal(evidence[0].provenance.locator, "2. Three Epistemic Layers > Layer C; p.4");
  assert.equal(evidence[1].provenance.locator, "p.5");
  assert.equal(evidence[0].provenance.sourceDigest, sha);

  // Full Twin-Lattice cycle integration
  const claim = "Recurring neural connectivity patterns reflect underlying structural constraints on information flow.";
  const mechanisms = generateCompetingMechanisms(claim);
  for (const lock of PRESUPPOSITIONAL_GLOSSARY) {
    assert.equal(checkSemanticIntegrity(lock, claim).action, "hold");
  }
  const critique = executeTetrahedralCritique({
    bareData: evidence[0].provenance.literalQuote,
    literatureFrame: "Cortical columns form simplicial topology.",
    pretrainingBiasCheck: "Disentangled default flat synaptic prior from retrieved spans.",
    phaseSpaceAnalysis: "Phase space reveals transient high-dimensional attractor beyond flat networks.",
  });
  const gate = evaluateTriStateExitGate({
    critique,
    integrity: { semanticIntegrityClear: true, dataIntegrityClear: true },
    hasUnresolvedAnomalies: false,
    needsNeighborVariable: false,
    isEndpointReached: true,
    isMutuallyExclusive: false,
  });
  assert.equal(gate.decision, "CONSTRICTION_POINT");

  const node = buildResearchNode({
    nodeId: "NODE-VTX-001",
    propositionId: "P3",
    claim,
    mechanism: mechanisms[5],
    evidence,
    competingBranchIds: mechanisms.map((m) => m.id),
    anomalies: [],
  });
  assert.equal(node.retrieved_evidence.length, 2);
});

test("T05: rejects top-level generative summaries and snippet/summary-only documents", async () => {
  const response: VertexSearchResponse = {
    summary: {
      summaryText: "Generative summary that must never enter provenance.",
    },
    results: [
      {
        document: {
          id: "doc-a",
          derivedStructData: {
            link: "gs://sovereign-node-vault/knowledge-corpus/doc-a.pdf",
            snippets: [{ snippet: "<b>Non-verbatim</b> snippet..." }],
          },
        },
      },
      {
        document: {
          id: "doc-b",
          derivedStructData: {
            link: "gs://sovereign-node-vault/knowledge-corpus/doc-b.pdf",
            summary: "Generative doc summary",
            extractive_segments: [],
          },
        },
      },
      {
        document: {
          id: "doc-c",
          derivedStructData: {
            link: "gs://sovereign-node-vault/knowledge-corpus/doc-c.md",
            extractive_segments: [
              { content: "Verbatim measured line from primary corpus." },
            ],
          },
        },
      },
    ],
  };

  const fetcher = makeVertexSearchLiveFetch(
    { searchTransport: () => response },
    (hit) => `Verified causal takeaway from ${hit.primaryDoc}`,
  );
  const evidence = await fetcher("primary corpus");
  assert.equal(evidence.length, 1);
  assert.equal(evidence[0].provenance.primaryDoc, "gs://sovereign-node-vault/knowledge-corpus/doc-c.md");
  assert.equal(evidence[0].provenance.literalQuote, "Verbatim measured line from primary corpus.");
});

test("T06: rejects exact, case-shifted, whitespace-collapsed, quote-wrapped, and empty tautologies", async () => {
  const multilineQuote = "Line one of verbatim span\n  Line two of verbatim span";
  assert.equal(normalizeProvenanceText(` "${multilineQuote}" `), "line one of verbatim span line two of verbatim span");
  assert.equal(isTautologicalInterpretation(multilineQuote, multilineQuote), true);
  assert.equal(isTautologicalInterpretation(multilineQuote, multilineQuote.toUpperCase()), true);
  assert.equal(
    isTautologicalInterpretation(multilineQuote, multilineQuote.replace(/\s+/g, " ")),
    true,
  );
  assert.equal(isTautologicalInterpretation(multilineQuote, `"${multilineQuote}"`), true);
  assert.equal(isTautologicalInterpretation(multilineQuote, "   "), true);
  assert.equal(
    isTautologicalInterpretation(
      multilineQuote,
      "Independent causal implication derived under locked glossary.",
    ),
    false,
  );

  const response: VertexSearchResponse = {
    results: [
      {
        document: {
          id: "doc-taut",
          derivedStructData: {
            link: "gs://sovereign-node-vault/doc-taut.md",
            extractive_segments: [{ content: multilineQuote }],
          },
        },
      },
    ],
  };

  const badOutputs = [
    multilineQuote,
    multilineQuote.toUpperCase(),
    multilineQuote.replace(/\s+/g, " "),
    `"${multilineQuote}"`,
    "   ",
  ];
  for (const bad of badOutputs) {
    const fetcher = makeVertexSearchLiveFetch(
      { searchTransport: () => response },
      () => bad,
    );
    const live = new LiveEvidenceRetriever(fetcher);
    assert.equal((await fetcher("query")).length, 0);
    assert.equal((await live.fetchPrimaryEvidence("query")).length, 0);
  }
});

test("T07: missing primaryDoc never falls back to doc.id/name/title, and requireGcsUri gates gs://", () => {
  const missingUriResponse: VertexSearchResponse = {
    results: [
      {
        document: {
          id: "doc-99",
          name: "projects/1079017551376/locations/global/collections/default_collection/dataStores/s/branches/0/documents/doc-99",
          derivedStructData: {
            title: "Untitled Document",
            extractive_segments: [{ content: "Valid verbatim span without URI" }],
          },
        },
      },
    ],
  };
  assert.equal(extractVertexSearchHits(missingUriResponse).length, 0);

  const httpsResponse: VertexSearchResponse = {
    results: [
      {
        document: {
          id: "doc-web",
          derivedStructData: {
            link: "https://example.org/paper.pdf",
            extractive_segments: [{ content: "External paper verbatim span." }],
          },
        },
      },
    ],
  };
  assert.equal(extractVertexSearchHits(httpsResponse, { requireGcsUri: false }).length, 1);
  assert.equal(extractVertexSearchHits(httpsResponse, { requireGcsUri: true }).length, 0);
});

test("T08: locator precedence and deterministic fallback formatting", () => {
  const response: VertexSearchResponse = {
    results: [
      {
        document: {
          id: "d1",
          derivedStructData: {
            link: "gs://sovereign-node-vault/a.md",
            extractive_segments: [
              {
                content: "Span A",
                section: "Layer B",
                line_start: 63,
                line_end: 66,
              },
              {
                content: "Span B",
                byte_start: 1024,
                byte_end: 1280,
              },
              {
                content: "Span C",
              },
            ],
            extractive_answers: [
              { content: "Answer 0" },
              { content: "Answer 1" },
            ],
          },
        },
      },
    ],
  };

  const hits = extractVertexSearchHits(response);
  assert.deepEqual(
    hits.map((h) => h.locator),
    [
      "Layer B; L63-L66",
      "bytes:1024-1280",
      "extractive_segment[2]",
      "extractive_answer[0]",
      "extractive_answer[1]",
    ],
  );
});

test("T09: sourceDigest precedence (sha256, rawBytes + span check, etag, crc32c, generation, span-sha256, requireUpstreamDigest)", () => {
  const upperHex = "E433F6C0A1B2C3D4E5F60718293A4B5C6D7E8F90A1B2C3D4E5F60718293A4B5C";
  const rawDocText = "Header\nExact verbatim quote inside rawBytes.\nFooter";
  const expectedRawSha = createHash("sha256").update(rawDocText, "utf8").digest("hex");

  const response: VertexSearchResponse = {
    results: [
      {
        document: {
          id: "d-sha",
          structData: { sha256: `SHA256:${upperHex}` },
          derivedStructData: {
            link: "gs://sovereign-node-vault/sha.md",
            extractive_segments: [{ content: "Quote 1" }],
          },
        },
      },
      {
        document: {
          id: "d-raw",
          content: {
            uri: "gs://sovereign-node-vault/raw.md",
            rawBytes: Buffer.from(rawDocText, "utf8").toString("base64"),
          },
          derivedStructData: {
            extractive_segments: [
              { content: "Exact verbatim quote inside rawBytes." },
              { content: "Fabricated quote absent from rawBytes." },
            ],
          },
        },
      },
      {
        document: {
          id: "d-etag",
          structData: { etag: '"abc-etag"' },
          derivedStructData: {
            link: "gs://sovereign-node-vault/etag.md",
            extractive_segments: [{ content: "Quote etag" }],
          },
        },
      },
      {
        document: {
          id: "d-crc",
          structData: { crc32c: "deadbeef" },
          derivedStructData: {
            link: "gs://sovereign-node-vault/crc.md",
            extractive_segments: [{ content: "Quote crc" }],
          },
        },
      },
      {
        document: {
          id: "d-gen",
          structData: { generation: 17000001 },
          derivedStructData: {
            link: "gs://sovereign-node-vault/gen.md",
            extractive_segments: [{ content: "Quote gen" }],
          },
        },
      },
      {
        document: {
          id: "d-span",
          derivedStructData: {
            link: "gs://sovereign-node-vault/span.md",
            extractive_segments: [{ content: "Quote fallback" }],
          },
        },
      },
    ],
  };

  const hits = extractVertexSearchHits(response, { maxResults: 20 });
  assert.equal(hits.length, 6);
  assert.equal(hits[0].sourceDigest, upperHex.toLowerCase());
  assert.equal(hits[0].digestKind, "sha256");

  assert.equal(hits[1].sourceDigest, expectedRawSha);
  assert.equal(hits[1].digestKind, "sha256");
  assert.equal(hits[1].exactSpanMatch, true);

  assert.equal(hits[2].sourceDigest, "etag:abc-etag");
  assert.equal(hits[2].digestKind, "etag");

  assert.equal(hits[3].sourceDigest, "crc32c:deadbeef");
  assert.equal(hits[3].digestKind, "crc32c");

  assert.equal(hits[4].sourceDigest, "generation:17000001");
  assert.equal(hits[4].digestKind, "generation");

  assert.match(hits[5].sourceDigest, /^span-sha256:[0-9a-f]{64}$/);
  assert.equal(hits[5].digestKind, "span_sha256");

  const strictHits = extractVertexSearchHits(response, {
    maxResults: 20,
    requireUpstreamDigest: true,
  });
  assert.equal(strictHits.length, 5);
  assert.equal(strictHits.some((h) => h.documentId === "d-span"), false);
});

test("T10: HTTP fetchImpl transport, auth headers, X-Goog-User-Project, missing-token & HTTP error handling", async () => {
  let seenUrl = "";
  let seenMethod = "";
  let seenHeaders: Record<string, string> = {};
  let seenBody: Record<string, unknown> = {};

  const hits = await searchVertexCorpus("sovereign prism query", {
    getAccessToken: async () => "tok-xyz",
    fetchImpl: async (url, init) => {
      seenUrl = url;
      seenMethod = init?.method ?? "";
      seenHeaders = init?.headers ?? {};
      seenBody = JSON.parse(init?.body ?? "{}") as Record<string, unknown>;
      return {
        ok: true,
        status: 200,
        async json() {
          return {
            results: [
              {
                document: {
                  id: "d-http",
                  derivedStructData: {
                    link: "gs://sovereign-node-vault/http.md",
                    extractive_segments: [{ content: "HTTP verbatim span." }],
                  },
                },
              },
            ],
          };
        },
        async text() {
          return "";
        },
      };
    },
  });

  assert.equal(hits.length, 1);
  assert.equal(
    seenUrl,
    `https://discoveryengine.googleapis.com/v1/${DEFAULT_VERTEX_SEARCH_SERVING_CONFIG}:search`,
  );
  assert.equal(seenMethod, "POST");
  assert.equal(seenHeaders.Authorization, "Bearer tok-xyz");
  assert.equal(seenHeaders["Content-Type"], "application/json");
  assert.equal(seenHeaders["X-Goog-User-Project"], "gen-lang-client-0934625583");
  assert.equal(seenBody.query, "sovereign prism query");

  // Missing token fails closed
  const prevVertexTok = process.env.VERTEX_SEARCH_ACCESS_TOKEN;
  const prevGcloudTok = process.env.CLOUDSDK_AUTH_ACCESS_TOKEN;
  const prevGoogleTok = process.env.GOOGLE_OAUTH_ACCESS_TOKEN;
  delete process.env.VERTEX_SEARCH_ACCESS_TOKEN;
  delete process.env.CLOUDSDK_AUTH_ACCESS_TOKEN;
  delete process.env.GOOGLE_OAUTH_ACCESS_TOKEN;
  try {
    await assert.rejects(
      () =>
        searchVertexCorpus("query", {
          fetchImpl: async () => ({
            ok: true,
            status: 200,
            async json() {
              return {};
            },
            async text() {
              return "";
            },
          }),
        }),
      /requires an access token/,
    );
  } finally {
    if (prevVertexTok !== undefined) process.env.VERTEX_SEARCH_ACCESS_TOKEN = prevVertexTok;
    if (prevGcloudTok !== undefined) process.env.CLOUDSDK_AUTH_ACCESS_TOKEN = prevGcloudTok;
    if (prevGoogleTok !== undefined) process.env.GOOGLE_OAUTH_ACCESS_TOKEN = prevGoogleTok;
  }

  // HTTP 403 surfaces clear error
  await assert.rejects(
    () =>
      searchVertexCorpus("query", {
        accessToken: "tok-xyz",
        fetchImpl: async () => ({
          ok: false,
          status: 403,
          async json() {
            return {};
          },
          async text() {
            return "PERMISSION_DENIED on sovereign-prism-engine";
          },
        }),
      }),
    /HTTP 403: PERMISSION_DENIED/,
  );
});

test("T11 & T12 & T13: whitespace short-circuit, 1-arg overload, and SSRL validateProvenanceChain integration", async () => {
  let calls = 0;
  const sourceText = "Primary vault document text with exact measured span.";
  const response: VertexSearchResponse = {
    results: [
      {
        document: {
          id: "d-1arg",
          derivedStructData: {
            link: "gs://sovereign-node-vault/vault.md",
            extractive_segments: [{ content: "exact measured span." }],
          },
        },
      },
    ],
  };

  const fetcher1Arg = makeVertexSearchLiveFetch({
    searchTransport: () => {
      calls += 1;
      return response;
    },
    deriveInterpretation: (hit) => `Causal reading of ${hit.primaryDoc}`,
  });

  // T11: Empty/whitespace query short-circuits without calling transport
  assert.deepEqual(await fetcher1Arg("   "), []);
  assert.equal(calls, 0);

  // T12: 1-arg overload matches 2-arg overload
  const ev1 = await fetcher1Arg("measured span");
  assert.equal(calls, 1);
  assert.equal(ev1.length, 1);

  const ev2 = adaptVertexSearchResponse(
    response,
    "measured span",
    (hit) => `Causal reading of ${hit.primaryDoc}`,
  );
  assert.deepEqual(ev1, ev2);

  // T13: SSRL validateProvenanceChain exactSpanMatch
  assert.equal(validateProvenanceChain(ev1[0], sourceText), true);
  assert.equal(ev1[0].provenance.exactSpanMatch, true);
  assert.equal(validateProvenanceChain(ev1[0], "Tampered artifact without span."), false);
  assert.equal(ev1[0].provenance.exactSpanMatch, false);
});

test("T14: Python twin parity for VertexSearchEvidenceAdapter & make_vertex_search_live_fetch", () => {
  const pyCode = [
    "import io, sys, contextlib",
    `sys.path.insert(0, ${JSON.stringify(SCRIPTS_DIR)})`,
    "import presuppositional_twin_lattice_rag as m",
    "assert m.resolve_vertex_search_serving_config() == m.DEFAULT_VERTEX_SEARCH_SERVING_CONFIG",
    "assert m.build_vertex_search_endpoint() == f'https://discoveryengine.googleapis.com/v1/{m.DEFAULT_VERTEX_SEARCH_SERVING_CONFIG}:search'",
    "body = m.build_vertex_search_request_body('w != R query', {'pageSize': 4})",
    "assert body['pageSize'] == 4",
    "assert body['contentSearchSpec']['snippetSpec']['returnSnippet'] is False",
    "assert 'summarySpec' not in body['contentSearchSpec']",
    "try:",
    "    m.make_vertex_search_live_fetch({})",
    "    raise AssertionError('Expected TypeError')",
    "except TypeError:",
    "    pass",
    "resp = {",
    "  'summary': {'summaryText': 'Ignore generative summary'},",
    "  'results': [",
    "    {'document': {'id': 'snip-only', 'derivedStructData': {'link': 'gs://sovereign-node-vault/s.md', 'snippets': [{'snippet': 'bad'}]}}},",
    "    {'document': {'id': 'no-uri', 'derivedStructData': {'extractive_segments': [{'content': 'orphan'}]}}},",
    "    {'document': {",
    "       'id': 'doc-ok',",
    "       'structData': {'ssrl_id': 'SSRL-PY-1', 'sha256': 'a' * 64},",
    "       'derivedStructData': {",
    "         'link': 'gs://sovereign-node-vault/knowledge-corpus/doc-ok.md',",
    "         'extractive_segments': [{'content': 'Line 1\\n  Line 2', 'pageIdentifier': 3, 'ancestorHeading': ['Sec 1', 'Sub A']}],",
    "         'extractive_answers': [{'content': 'Second distinct verbatim span.', 'pageIdentifier': 4}],",
    "       }",
    "    }}",
    "  ]",
    "}",
    "# Tautology rejected",
    "taut = m.adapt_vertex_search_response(resp, 'q', lambda h, q: 'line 1 line 2')",
    "assert len(taut) == 1 and taut[0].source_id == 'SSRL-PY-1#2'",
    "adapter = m.VertexSearchEvidenceAdapter({'search_transport': lambda req: resp}, lambda h, q: f'Causal link from {h.locator} for {q}')",
    "m.assert_live_retriever(adapter)",
    "buf = io.StringIO()",
    "with contextlib.redirect_stdout(buf):",
    "    node = m.PresuppositionalTwinLatticeEngine(retriever=adapter).run_presuppositional_research_cycle('P3')",
    "out = buf.getvalue()",
    "assert 'Provenance Density (PD): 1.00' in out",
    "assert len(node.retrieved_evidence) == 2",
    "assert node.retrieved_evidence[0]['provenance_chain']['locator'] == 'Sec 1 > Sub A; p.3'",
    "print('PY_VERTEX_OK')",
  ].join("\n");

  const proc = spawnSync("python3", ["-B", "-c", pyCode], {
    encoding: "utf8",
    env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" },
  });
  assert.equal(proc.status, 0, proc.stderr || proc.stdout);
  assert.match(proc.stdout, /PY_VERTEX_OK/);
});

test("T15: adversarial hardening for malformed JSON, null derivedStructData, empty quote strings, URL-encoded & summary-only payloads (TS + Python)", async () => {
  // 1. URL-encoded / path-traversal / query-injected servingConfig & apiEndpoint rejected
  for (const badCfg of [
    "projects/1079017551376/locations/global/collections/default_collection/engines/sovereign-prism-engine/servingConfigs/default_search?alt=media",
    "projects/1079017551376/locations/../collections/default_collection/engines/sovereign-prism-engine/servingConfigs/default_search",
    "projects/1079017551376/locations/global/engines/sovereign%2Fprism/servingConfigs/default_search",
  ]) {
    assert.throws(
      () => resolveVertexSearchServingConfig({ servingConfig: badCfg }),
      /Invalid Discovery Engine servingConfig/,
    );
  }
  assert.throws(
    () => buildVertexSearchEndpoint({ apiEndpoint: "https://evil.example?redirect=1" }),
    /Invalid Discovery Engine apiEndpoint/,
  );

  // 2. Malformed HTTP JSON & URL-encoded form string on wire reject cleanly
  await assert.rejects(
    () =>
      searchVertexCorpus("query", {
        accessToken: "tok",
        fetchImpl: async () => ({
          ok: true,
          status: 200,
          async json() {
            throw new SyntaxError("Unexpected token < in JSON");
          },
          async text() {
            return "<html>502</html>";
          },
        }),
      }),
    /malformed JSON response/,
  );
  await assert.rejects(
    () =>
      searchVertexCorpus("query", {
        accessToken: "tok",
        fetchImpl: async () => ({
          ok: true,
          status: 200,
          async json() {
            return "summary=only&encoded=1";
          },
          async text() {
            return '"summary=only&encoded=1"';
          },
        }),
      }),
    /expected top-level JSON object/,
  );

  // 3. null derivedStructData, empty quote strings ('""', '“”', "''", '``'), malformed rawBytes, & snake_case non-verbatim/summary flags
  const adversarialPayload = {
    results: [
      null,
      { document: null },
      {
        document: {
          id: "doc-null-derived",
          structData: null,
          derivedStructData: null,
          content: { uri: "gs://sovereign-node-vault/null.md", rawBytes: "not-valid-base64!!!" },
        },
      },
      {
        document: {
          id: "doc-empty-quotes",
          content: { uri: "gs://sovereign-node-vault/quotes.md", rawBytes: "!!!" },
          derivedStructData: {
            extractive_segments: [
              { content: "" },
              { content: "   " },
              { content: '""' },
              { content: "“   ”" },
              { content: "''" },
              { content: "``" },
            ],
            extractive_answers: [
              { content: "Non-verbatim answer", is_verbatim: false },
              { content: "Generative answer", is_generative: true },
              { content: "Summary answer", isSummary: true },
              { content: "Summary typed", type: "summary" },
            ],
          },
        },
      },
    ],
  } as unknown as VertexSearchResponse;

  const advFetch = makeVertexSearchLiveFetch(
    { searchTransport: () => adversarialPayload },
    () => "Valid causal interpretation.",
  );
  assert.deepEqual(await advFetch("query"), []);

  // 4. URL-encoded primaryDoc still enforces sourceArtifacts exactSpanMatch + URL-encoded tautology rejected + requireGcsUri finds gs://
  const urlEncResp: VertexSearchResponse = {
    results: [
      {
        document: {
          id: "doc-enc",
          structData: { gcs_uri: "gs://sovereign-node-vault/My%20Doc.md" },
          derivedStructData: {
            link: "https://storage.googleapis.com/sovereign-node-vault/My%20Doc.md",
            extractive_segments: [
              { content: "Hallucinated span absent from artifact." },
              { content: "Verified measured span." },
            ],
          },
        },
      },
    ],
  };

  // URL-encoded tautology rejected
  const urlTautFetch = makeVertexSearchLiveFetch(
    {
      requireGcsUri: true,
      sourceArtifacts: { "gs://sovereign-node-vault/My Doc.md": "Header\nVerified measured span.\nFooter" },
      searchTransport: () => urlEncResp,
    },
    (hit) => encodeURIComponent(hit.literalQuote),
  );
  assert.deepEqual(await urlTautFetch("query"), []);

  // Valid interpretation keeps only the span verified against decoded sourceArtifacts key
  const verifiedFetch = makeVertexSearchLiveFetch(
    {
      requireGcsUri: true,
      sourceArtifacts: { "gs://sovereign-node-vault/My Doc.md": "Header\nVerified measured span.\nFooter" },
      searchTransport: () => urlEncResp,
    },
    (hit) => `Causal consequence derived from ${hit.primaryDoc}`,
  );
  const verifiedEv = await verifiedFetch("query");
  assert.equal(verifiedEv.length, 1);
  assert.equal(verifiedEv[0].provenance.primaryDoc, "gs://sovereign-node-vault/My%20Doc.md");
  assert.equal(verifiedEv[0].provenance.literalQuote, "Verified measured span.");
  assert.equal(verifiedEv[0].provenance.exactSpanMatch, true);

  // 5. Python parity on malformed rawBytes, empty quote strings, URL-encoded artifacts & tautology
  const pyAdv = [
    "import sys, urllib.parse",
    `sys.path.insert(0, ${JSON.stringify(SCRIPTS_DIR)})`,
    "import presuppositional_twin_lattice_rag as m",
    "bad = {'results': [{'document': {'id': 'd1', 'content': {'uri': 'gs://b/My%20Doc.md', 'rawBytes': 'not-valid-base64!!!'}, 'derivedStructData': {'extractive_segments': [{'content': '\"\"'}, {'content': '“ ”'}, {'content': 'bad', 'is_verbatim': False}, {'content': 'Real span.'}]}}}]}",
    "hits = m.extract_vertex_search_hits(bad, {'source_artifacts': {'gs://b/My Doc.md': 'Only Real span. here'}})",
    "assert len(hits) == 1 and hits[0].literal_quote == 'Real span.' and hits[0].exact_span_match is True",
    "assert m.adapt_vertex_search_response(bad, 'q', lambda h, q: urllib.parse.quote(h.literal_quote)) == []",
    "print('PY_ADV_OK')",
  ].join("\n");
  const proc = spawnSync("python3", ["-B", "-c", pyAdv], {
    encoding: "utf8",
    env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" },
  });
  assert.equal(proc.status, 0, proc.stderr || proc.stdout);
  assert.match(proc.stdout, /PY_ADV_OK/);
});

test("T16: blocks double-encoded & trailing-punctuation tautologies, URI traversal/empty-bucket/sensitive-root primaryDocs, and non-dict Python options", () => {
  assert.equal(isTautologicalInterpretation("Exact primary quote.", "Exact primary quote"), true);
  assert.equal(
    isTautologicalInterpretation(
      "Exact primary quote",
      encodeURIComponent(encodeURIComponent("Exact primary quote")),
    ),
    true,
  );
  assert.equal(
    validateProvenanceChain({
      sourceId: "TAUT-PERIOD",
      provenance: {
        primaryDoc: "gs://sovereign-node-vault/doc.md",
        literalQuote: "Exact primary quote.",
        empiricalContext: "Context",
        derivedInterpretation: "Exact primary quote",
      },
      relevanceScore: 0.9,
    }),
    false,
  );
  assert.equal(
    validateProvenanceChain({
      sourceId: "TAUT-DBLENC",
      provenance: {
        primaryDoc: "gs://sovereign-node-vault/doc.md",
        literalQuote: "Exact primary quote",
        empiricalContext: "Context",
        derivedInterpretation: encodeURIComponent(encodeURIComponent("Exact primary quote")),
      },
      relevanceScore: 0.9,
    }),
    false,
  );

  for (const badUri of [
    "gs:///missing-bucket/obj",
    "gs://sovereign-node-vault/../../etc/passwd",
    "gs://sovereign-node-vault/%2e%2e/secret",
    "gs://sovereign-node-vault/%252e%252e/secret",
    "file:///etc/passwd",
    "https://example.com/a/../../etc/passwd",
  ]) {
    const hits = extractVertexSearchHits({
      results: [
        {
          id: "u1",
          document: {
            id: "u1",
            structData: { gcs_uri: badUri },
            derivedStructData: { extractive_segments: [{ content: "Valid verbatim span" }] },
          },
        },
      ],
    });
    assert.equal(hits.length, 0, `Expected URI rejection for: ${badUri}`);
  }

  assert.throws(
    () => buildVertexSearchEndpoint({ apiEndpoint: "https://discoveryengine.googleapis.com/../../evil" }),
    /Invalid Discovery Engine apiEndpoint/,
  );

  const pyT16 = [
    "import sys, urllib.parse",
    `sys.path.insert(0, ${JSON.stringify(SCRIPTS_DIR)})`,
    "import presuppositional_twin_lattice_rag as m",
    "assert m.is_tautological_interpretation('Exact primary quote.', 'Exact primary quote') is True",
    "assert m.is_tautological_interpretation('Exact primary quote', urllib.parse.quote(urllib.parse.quote('Exact primary quote'))) is True",
    "for u in ['gs:///missing/obj', 'gs://sovereign-node-vault/../../etc/passwd', 'gs://sovereign-node-vault/%2e%2e/secret', 'gs://sovereign-node-vault/%252e%252e/secret', 'file:///etc/passwd', 'https://example.com/a/../../etc/passwd']:",
    "    assert m.extract_vertex_search_hits({'results': [{'id': '1', 'document': {'id': '1', 'structData': {'gcs_uri': u}, 'derivedStructData': {'extractive_segments': [{'content': 'Valid span'}]}}}]}) == []",
    "try:",
    "    m.VertexSearchEvidenceAdapter('invalid-non-dict', lambda h, q: 'interp')",
    "    raise AssertionError('Expected TypeError')",
    "except TypeError:",
    "    pass",
    "print('PY_T16_OK')",
  ].join("\n");
  const proc = spawnSync("python3", ["-B", "-c", pyT16], {
    encoding: "utf8",
    env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" },
  });
  assert.equal(proc.status, 0, proc.stderr || proc.stdout);
  assert.match(proc.stdout, /PY_T16_OK/);
});

