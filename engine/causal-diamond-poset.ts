/**
 * Pillar II — Pre-Poset Tarjan-Condensed Causal-Diamond & Poset Kernel (`B1–B5`),
 * Cartwright-Harary Z_2 Frustrated-Cycle Holonomy, Parameter-Free Exact-Rational
 * Variational Resolvent, Non-Tautological Cobordism Chaining, McKay 1-WL + IR
 * Canonical Isomorphism (`S38` 5-State Verdict Lattice), and Split TwinGlass
 * Geometry Coordinators (`TrackerLedger`, `TwinCoordinator`, `DiamondCoordinator`,
 * `HourglassCoordinator`, `SpectralCoordinator`, `CircularRingReferee`).
 *
 * Zero external dependencies; compatible with `node --experimental-strip-types`.
 */

import { createHash } from "node:crypto";
import { absBigInt, gcdBigInt, popcountBigInt } from "./fca-galois-lattice.ts";

export type ExactRational = {
  readonly num: bigint;
  readonly den: bigint;
};

function lexCmp(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function numberToExactRational(x: number): ExactRational {
  if (!Number.isFinite(x)) {
    throw new RangeError(`ExactRational number must be finite, got ${x}`);
  }
  if (x === 0) {
    return { num: 0n, den: 1n };
  }
  if (Number.isSafeInteger(x)) {
    return { num: BigInt(x), den: 1n };
  }
  const str = x.toString();
  const match = /^([+-]?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(str);
  if (!match) {
    throw new RangeError(`Cannot convert number ${x} to ExactRational`);
  }
  const sign = match[1] === "-" ? -1n : 1n;
  const intPart = match[2];
  const fracPart = match[3] ?? "";
  const exp = match[4] ? Number.parseInt(match[4], 10) : 0;
  const digits = BigInt(intPart + fracPart) * sign;
  const netExp = exp - fracPart.length;
  if (digits === 0n) {
    return { num: 0n, den: 1n };
  }
  if (netExp >= 0) {
    return { num: digits * 10n ** BigInt(netExp), den: 1n };
  }
  const den = 10n ** BigInt(-netExp);
  const g = gcdBigInt(absBigInt(digits), den);
  return { num: digits / g, den: den / g };
}

export function rat(num: bigint | number, den: bigint | number = 1n): ExactRational {
  if (typeof num === "number" && !Number.isSafeInteger(num)) {
    const rn = numberToExactRational(num);
    const rd = typeof den === "number" ? numberToExactRational(den) : rat(den, 1n);
    if (rd.num === 0n) {
      throw new RangeError("ExactRational denominator cannot be zero");
    }
    return rat(rn.num * rd.den, rn.den * rd.num);
  }
  if (typeof den === "number" && !Number.isSafeInteger(den)) {
    const rn = rat(num, 1n);
    const rd = numberToExactRational(den);
    if (rd.num === 0n) {
      throw new RangeError("ExactRational denominator cannot be zero");
    }
    return rat(rn.num * rd.den, rn.den * rd.num);
  }
  let n = typeof num === "bigint" ? num : BigInt(num);
  let d = typeof den === "bigint" ? den : BigInt(den);
  if (d === 0n) {
    throw new RangeError("ExactRational denominator cannot be zero");
  }
  if (d < 0n) {
    n = -n;
    d = -d;
  }
  if (n === 0n) {
    return { num: 0n, den: 1n };
  }
  const g = gcdBigInt(absBigInt(n), d);
  return { num: n / g, den: d / g };
}

export const RAT_ZERO: ExactRational = { num: 0n, den: 1n };
export const RAT_ONE: ExactRational = { num: 1n, den: 1n };
export const RAT_HALF: ExactRational = { num: 1n, den: 2n };

export function ratAdd(a: ExactRational, b: ExactRational): ExactRational {
  return rat(a.num * b.den + b.num * a.den, a.den * b.den);
}

export function ratSub(a: ExactRational, b: ExactRational): ExactRational {
  return rat(a.num * b.den - b.num * a.den, a.den * b.den);
}

export function ratMul(a: ExactRational, b: ExactRational): ExactRational {
  return rat(a.num * b.num, a.den * b.den);
}

export function ratDiv(a: ExactRational, b: ExactRational): ExactRational {
  if (b.num === 0n) {
    throw new RangeError("ExactRational division by zero");
  }
  return rat(a.num * b.den, a.den * b.num);
}

export function ratCmp(a: ExactRational, b: ExactRational): -1 | 0 | 1 {
  const lhs = a.num * b.den;
  const rhs = b.num * a.den;
  return lhs < rhs ? -1 : lhs > rhs ? 1 : 0;
}

export function ratEq(a: ExactRational, b: ExactRational): boolean {
  return a.num === b.num && a.den === b.den;
}

export function ratToString(a: ExactRational): string {
  return a.den === 1n ? `${a.num}` : `${a.num}/${a.den}`;
}

/** 3-bit monotonic disposition flags (`0x07` = `POS | NEG | OPEN`). */
export const FLAG_POS = 1;
export const FLAG_NEG = 2;
export const FLAG_OPEN = 4;
export const FLAG_0x07_OPEN = FLAG_POS | FLAG_NEG | FLAG_OPEN;

export type CausalNodeRecord = {
  id: string;
  mPrior: bigint;
  flags: number;
  localityMask: bigint;
};

export type CausalEdgeRecord = {
  id: string;
  from: string;
  to: string;
  flags: number;
  localityMask: bigint;
};

export type TombstoneOverlayEntry = {
  targetKind: "node" | "edge";
  targetId: string;
  reason: string;
  sequence: number;
};

/**
 * Directed typed causal graph with 3-bit monotonic flags (`POS | NEG | OPEN`)
 * and custody-preserving `TOMBSTONE` retraction overlay (`KILL != delete`).
 */
export class CausalPosetGraph {
  private readonly nodes = new Map<string, CausalNodeRecord>();
  private readonly edges = new Map<string, CausalEdgeRecord>();
  private readonly tombstonedNodes = new Map<string, TombstoneOverlayEntry>();
  private readonly tombstonedEdges = new Map<string, TombstoneOverlayEntry>();
  private tombstoneSeq = 0;

  readonly localityMask: bigint;
  readonly hubId: string;

  constructor(opts?: { localityMask?: bigint; hubId?: string }) {
    this.localityMask = opts?.localityMask ?? 0n;
    this.hubId = opts?.hubId ?? "default-hub";
  }

  upsertNode(opts: {
    id: string;
    mPrior?: bigint | number;
    flags?: number;
    localityMask?: bigint;
  }): CausalNodeRecord {
    const id = opts.id.trim();
    if (!id) throw new Error("Node id cannot be empty");
    const mPrior =
      opts.mPrior === undefined
        ? 0n
        : typeof opts.mPrior === "bigint"
          ? opts.mPrior
          : BigInt(opts.mPrior);
    if (mPrior < 0n) {
      throw new RangeError(`Node ${id} mPrior must be non-negative, got ${mPrior}`);
    }
    const flags = (opts.flags ?? FLAG_POS) & 0x07;
    const existing = this.nodes.get(id);
    const updated: CausalNodeRecord = existing
      ? {
          id,
          mPrior: mPrior > existing.mPrior ? mPrior : existing.mPrior,
          flags: existing.flags | flags, // 3-bit monotonic OR
          localityMask: existing.localityMask | (opts.localityMask ?? this.localityMask),
        }
      : {
          id,
          mPrior,
          flags,
          localityMask: opts.localityMask ?? this.localityMask,
        };
    this.nodes.set(id, updated);
    return updated;
  }

  upsertEdge(opts: {
    id?: string;
    from: string;
    to: string;
    flags?: number;
    localityMask?: bigint;
  }): CausalEdgeRecord {
    const from = opts.from.trim();
    const to = opts.to.trim();
    if (!from || !to) throw new Error("Edge endpoints cannot be empty");
    if (!this.nodes.has(from)) this.upsertNode({ id: from, mPrior: 0n });
    if (!this.nodes.has(to)) this.upsertNode({ id: to, mPrior: 0n });
    const flags = (opts.flags ?? FLAG_POS) & 0x07;
    const id = opts.id?.trim() || `${from}->${to}`;
    const existing = this.edges.get(id);
    if (existing && (existing.from !== from || existing.to !== to)) {
      throw new Error(`Edge id ${id} already bound to ${existing.from}->${existing.to}`);
    }
    const updated: CausalEdgeRecord = existing
      ? {
          ...existing,
          flags: existing.flags | flags, // 3-bit monotonic OR
          localityMask: existing.localityMask | (opts.localityMask ?? this.localityMask),
        }
      : {
          id,
          from,
          to,
          flags,
          localityMask: opts.localityMask ?? this.localityMask,
        };
    this.edges.set(id, updated);
    return updated;
  }

  tombstoneNode(nodeId: string, reason: string): TombstoneOverlayEntry {
    if (!this.nodes.has(nodeId)) {
      throw new Error(`Cannot tombstone unknown node: ${nodeId}`);
    }
    if (!reason.trim()) {
      throw new Error("Tombstone retraction requires a non-empty reason");
    }
    const existing = this.tombstonedNodes.get(nodeId);
    if (existing) return existing;
    const entry: TombstoneOverlayEntry = {
      targetKind: "node",
      targetId: nodeId,
      reason: reason.trim(),
      sequence: ++this.tombstoneSeq,
    };
    this.tombstonedNodes.set(nodeId, entry);
    return entry;
  }

  tombstoneEdge(edgeId: string, reason: string): TombstoneOverlayEntry {
    if (!this.edges.has(edgeId)) {
      throw new Error(`Cannot tombstone unknown edge: ${edgeId}`);
    }
    if (!reason.trim()) {
      throw new Error("Tombstone retraction requires a non-empty reason");
    }
    const existing = this.tombstonedEdges.get(edgeId);
    if (existing) return existing;
    const entry: TombstoneOverlayEntry = {
      targetKind: "edge",
      targetId: edgeId,
      reason: reason.trim(),
      sequence: ++this.tombstoneSeq,
    };
    this.tombstonedEdges.set(edgeId, entry);
    return entry;
  }

  isNodeTombstoned(nodeId: string): boolean {
    return this.tombstonedNodes.has(nodeId);
  }

  isEdgeTombstoned(edgeId: string): boolean {
    return this.tombstonedEdges.has(edgeId);
  }

  /** Custody lookup preserves retracted records (`ITEM_LOST = 0`). */
  getNodeCustody(nodeId: string): CausalNodeRecord | undefined {
    return this.nodes.get(nodeId);
  }

  getEdgeCustody(edgeId: string): CausalEdgeRecord | undefined {
    return this.edges.get(edgeId);
  }

  listTombstones(): TombstoneOverlayEntry[] {
    return [...this.tombstonedNodes.values(), ...this.tombstonedEdges.values()].sort(
      (a, b) => a.sequence - b.sequence,
    );
  }

  activeNodes(): CausalNodeRecord[] {
    return [...this.nodes.values()]
      .filter((n) => !this.tombstonedNodes.has(n.id))
      .sort((a, b) => lexCmp(a.id, b.id));
  }

  activeEdges(): CausalEdgeRecord[] {
    return [...this.edges.values()]
      .filter(
        (e) =>
          !this.tombstonedEdges.has(e.id) &&
          !this.tombstonedNodes.has(e.from) &&
          !this.tombstonedNodes.has(e.to),
      )
      .sort((a, b) => lexCmp(a.id, b.id));
  }
}

export type SccComponentKind =
  | "ANCHORED_DAG_NODE"
  | "EQUILIBRIUM_WEB"
  | "CIRC_UNGROUNDED"
  | "SLIP_UNANCHORED";

export type CondensedSccNode = {
  sccId: number;
  members: string[];
  sumMPrior: bigint;
  hasIncomingAnchoredEdge: boolean;
  isAnchored: boolean;
  /** Flagged `CIRC` iff `|C| >= 2` AND `sum(M_prior) == 0` AND zero incoming anchored edges. */
  isCirc: boolean;
  kind: SccComponentKind;
};

export type CondensedCausalDag = {
  graph: CausalPosetGraph;
  sccs: CondensedSccNode[];
  nodeToScc: ReadonlyMap<string, number>;
  /** Topologically sorted SCC indices `0 .. sccs.length - 1`. */
  topoOrder: number[];
  /** Deduplicated acyclic adjacency `uScc -> sorted vScc[]`. */
  outAdj: number[][];
  inAdj: number[][];
  openNodeIds: string[];
  openEdgeIds: string[];
  circComponents: CondensedSccNode[];
  equilibriumWebComponents: CondensedSccNode[];
};

/**
 * Pre-poset Tarjan SCC condensation:
 * - Quarantines `OPEN` (`0x07`) nodes/edges from exerting causal reachability force.
 * - Circular contextual webs (`|C| >= 2`) with `sum(M_prior) > 0` or incoming anchored
 *   support are valid `EQUILIBRIUM_WEB` components.
 * - Flags `CIRC` iff `|C| >= 2` AND `sum(M_prior) == 0` AND zero incoming anchored edges.
 * - Condenses all SCCs into a strict topological DAG.
 */
export function condenseTarjanScc(graph: CausalPosetGraph): CondensedCausalDag {
  const allActiveNodes = graph.activeNodes();
  const allActiveEdges = graph.activeEdges();

  const openNodeSet = new Set<string>();
  const determinateNodes: CausalNodeRecord[] = [];
  for (const node of allActiveNodes) {
    if ((node.flags & FLAG_OPEN) !== 0) {
      openNodeSet.add(node.id);
    } else {
      determinateNodes.push(node);
    }
  }

  const openEdgeIds: string[] = [];
  const posAdj = new Map<string, string[]>();
  for (const node of determinateNodes) {
    posAdj.set(node.id, []);
  }

  for (const edge of allActiveEdges) {
    if (
      (edge.flags & FLAG_OPEN) !== 0 ||
      openNodeSet.has(edge.from) ||
      openNodeSet.has(edge.to)
    ) {
      if ((edge.flags & FLAG_OPEN) !== 0) openEdgeIds.push(edge.id);
      continue;
    }
    // Positive non-OPEN causal bonds define entailment / reachability order
    if ((edge.flags & FLAG_POS) !== 0) {
      posAdj.get(edge.from)!.push(edge.to);
    }
  }
  for (const list of posAdj.values()) {
    list.sort();
  }

  // Tarjan SCC
  let indexCounter = 0;
  const indexMap = new Map<string, number>();
  const lowlink = new Map<string, number>();
  const onStack = new Set<string>();
  const stack: string[] = [];
  const rawComponents: string[][] = [];

  function strongConnect(v: string): void {
    indexMap.set(v, indexCounter);
    lowlink.set(v, indexCounter);
    indexCounter += 1;
    stack.push(v);
    onStack.add(v);

    for (const w of posAdj.get(v) ?? []) {
      if (!indexMap.has(w)) {
        strongConnect(w);
        lowlink.set(v, Math.min(lowlink.get(v)!, lowlink.get(w)!));
      } else if (onStack.has(w)) {
        lowlink.set(v, Math.min(lowlink.get(v)!, indexMap.get(w)!));
      }
    }

    if (lowlink.get(v) === indexMap.get(v)) {
      const comp: string[] = [];
      while (stack.length > 0) {
        const w = stack.pop()!;
        onStack.delete(w);
        comp.push(w);
        if (w === v) break;
      }
      comp.sort();
      rawComponents.push(comp);
    }
  }

  for (const node of determinateNodes) {
    if (!indexMap.has(node.id)) {
      strongConnect(node.id);
    }
  }

  // Sort raw components deterministically by first member ID before indexing, then topo-sort
  rawComponents.sort((a, b) => lexCmp(a[0], b[0]));
  const k = rawComponents.length;
  const tempNodeToComp = new Map<string, number>();
  for (let i = 0; i < k; i += 1) {
    for (const m of rawComponents[i]) tempNodeToComp.set(m, i);
  }

  const tempOut = Array.from({ length: k }, () => new Set<number>());
  const indeg = new Array<number>(k).fill(0);
  for (const [u, targets] of posAdj.entries()) {
    const cu = tempNodeToComp.get(u)!;
    for (const v of targets) {
      const cv = tempNodeToComp.get(v)!;
      if (cu !== cv && !tempOut[cu].has(cv)) {
        tempOut[cu].add(cv);
        indeg[cv] += 1;
      }
    }
  }

  // Deterministic Kahn topological order
  const ready: number[] = [];
  for (let i = 0; i < k; i += 1) {
    if (indeg[i] === 0) ready.push(i);
  }
  const topoRaw: number[] = [];
  while (ready.length > 0) {
    ready.sort((a, b) => lexCmp(rawComponents[a][0], rawComponents[b][0]));
    const u = ready.shift()!;
    topoRaw.push(u);
    for (const v of tempOut[u]) {
      indeg[v] -= 1;
      if (indeg[v] === 0) ready.push(v);
    }
  }

  // Re-index SCCs in exact topological order 0 .. k-1 so u < v for every DAG edge u -> v
  const oldToNew = new Map<number, number>();
  for (let newIdx = 0; newIdx < topoRaw.length; newIdx += 1) {
    oldToNew.set(topoRaw[newIdx], newIdx);
  }

  const outAdj: number[][] = Array.from({ length: k }, () => []);
  const inAdj: number[][] = Array.from({ length: k }, () => []);
  for (let oldU = 0; oldU < k; oldU += 1) {
    const u = oldToNew.get(oldU)!;
    const outs = [...tempOut[oldU]].map((oldV) => oldToNew.get(oldV)!).sort((a, b) => a - b);
    outAdj[u] = outs;
    for (const v of outs) {
      inAdj[v].push(u);
    }
  }
  for (const ins of inAdj) ins.sort((a, b) => a - b);

  const nodeRecordMap = new Map(determinateNodes.map((n) => [n.id, n]));
  const nodeToScc = new Map<string, number>();
  const sccs: CondensedSccNode[] = [];

  for (let sccId = 0; sccId < k; sccId += 1) {
    const members = rawComponents[topoRaw[sccId]];
    let sumMPrior = 0n;
    for (const m of members) {
      nodeToScc.set(m, sccId);
      sumMPrior += nodeRecordMap.get(m)!.mPrior;
    }
    const hasIncomingAnchoredEdge = inAdj[sccId].some((pred) => sccs[pred].isAnchored);
    const isAnchored = sumMPrior > 0n || hasIncomingAnchoredEdge;
    const isMultiNode = members.length >= 2;
    const isCirc = isMultiNode && sumMPrior === 0n && !hasIncomingAnchoredEdge;

    let kind: SccComponentKind;
    if (isCirc) {
      kind = "CIRC_UNGROUNDED";
    } else if (isMultiNode && isAnchored) {
      kind = "EQUILIBRIUM_WEB";
    } else if (isAnchored) {
      kind = "ANCHORED_DAG_NODE";
    } else {
      kind = "SLIP_UNANCHORED";
    }

    sccs.push({
      sccId,
      members,
      sumMPrior,
      hasIncomingAnchoredEdge,
      isAnchored,
      isCirc,
      kind,
    });
  }

  return {
    graph,
    sccs,
    nodeToScc,
    topoOrder: Array.from({ length: k }, (_, i) => i),
    outAdj,
    inAdj,
    openNodeIds: [...openNodeSet].sort(),
    openEdgeIds: openEdgeIds.sort(),
    circComponents: sccs.filter((c) => c.isCirc),
    equilibriumWebComponents: sccs.filter((c) => c.kind === "EQUILIBRIUM_WEB"),
  };
}

type FlowEdge = {
  to: number;
  rev: number;
  cap: number;
};

/**
 * Exact deterministic integer Dinic blocking-flow solver.
 */
export function dinicMaxFlow(
  numVertices: number,
  edges: readonly { from: number; to: number; cap: number }[],
  source: number,
  sink: number,
): number {
  if (source === sink) return 0;
  const adj: FlowEdge[][] = Array.from({ length: numVertices }, () => []);
  for (const e of edges) {
    if (e.cap <= 0) continue;
    const fwd: FlowEdge = { to: e.to, rev: adj[e.to].length, cap: e.cap };
    const bwd: FlowEdge = { to: e.from, rev: adj[e.from].length, cap: 0 };
    adj[e.from].push(fwd);
    adj[e.to].push(bwd);
  }

  const level = new Int32Array(numVertices);
  const iter = new Int32Array(numVertices);

  function bfs(): boolean {
    level.fill(-1);
    level[source] = 0;
    const queue: number[] = [source];
    let head = 0;
    while (head < queue.length) {
      const v = queue[head++];
      for (const e of adj[v]) {
        if (e.cap > 0 && level[e.to] < 0) {
          level[e.to] = level[v] + 1;
          queue.push(e.to);
        }
      }
    }
    return level[sink] >= 0;
  }

  function dfs(v: number, upTo: number): number {
    if (v === sink) return upTo;
    for (let i = iter[v]; i < adj[v].length; i += 1) {
      iter[v] = i;
      const e = adj[v][i];
      if (e.cap > 0 && level[v] < level[e.to]) {
        const d = dfs(e.to, Math.min(upTo, e.cap));
        if (d > 0) {
          e.cap -= d;
          adj[e.to][e.rev].cap += d;
          return d;
        }
      }
    }
    return 0;
  }

  let flow = 0;
  const INF = 0x3fffffff;
  while (bfs()) {
    iter.fill(0);
    let pushed = dfs(source, INF);
    while (pushed > 0) {
      flow += pushed;
      pushed = dfs(source, INF);
    }
  }
  return flow;
}

function computeHasseCoversOnSubset(
  cond: CondensedCausalDag,
  subsetAsc: readonly number[],
): {
  localIndex: Map<number, number>;
  rawEdges: [number, number][];
  hasseEdges: [number, number][];
  reachMasks: bigint[];
} {
  const n = subsetAsc.length;
  const localIndex = new Map<number, number>();
  for (let i = 0; i < n; i += 1) localIndex.set(subsetAsc[i], i);

  const rawAdj: number[][] = Array.from({ length: n }, () => []);
  const rawEdges: [number, number][] = [];
  for (let i = 0; i < n; i += 1) {
    const uScc = subsetAsc[i];
    for (const vScc of cond.outAdj[uScc]) {
      const j = localIndex.get(vScc);
      if (j !== undefined) {
        rawAdj[i].push(j);
        rawEdges.push([i, j]);
      }
    }
  }

  // Reverse topological transitive closure (since subsetAsc is already in ascending topo order)
  const reachMasks = new Array<bigint>(n).fill(0n);
  for (let i = n - 1; i >= 0; i -= 1) {
    let r = 0n;
    for (const j of rawAdj[i]) {
      r |= (1n << BigInt(j)) | reachMasks[j];
    }
    reachMasks[i] = r;
  }

  // Exact DAG transitive reduction (Hasse cover relation)
  const hasseEdges: [number, number][] = [];
  for (let i = 0; i < n; i += 1) {
    let indirect = 0n;
    for (const j of rawAdj[i]) {
      indirect |= reachMasks[j];
    }
    for (const j of rawAdj[i]) {
      if ((indirect & (1n << BigInt(j))) === 0n) {
        hasseEdges.push([i, j]);
      }
    }
  }

  return { localIndex, rawEdges, hasseEdges, reachMasks };
}

/**
 * Exact Cartwright-Harary Z_2 signed-graph frustration index `Phi_contradict(D) in Z_>=0`
 * over determinate signed edges (non-tombstoned, non-OPEN) induced on `memberNodeIds`.
 *
 * Decomposes into undirected biconnected components (where frustration index is additive),
 * verifies fast BFS 2-coloring balance (`0` when Harary-balanced), and solves exact
 * minimum edge-disagreement on unbalanced blocks via branch-and-bound.
 * 100% independent of spanning-tree choice and vertex permutation.
 */
export function computeCartwrightHararyFrustration(
  graph: CausalPosetGraph,
  memberNodeIds: ReadonlySet<string>,
): {
  frustrationRank: number;
  unbalancedBlockCount: number;
  determinateSignedEdgeCount: number;
} {
  const nodes = [...memberNodeIds].filter(
    (id) => !graph.isNodeTombstoned(id) && ((graph.getNodeCustody(id)?.flags ?? 0) & FLAG_OPEN) === 0,
  );
  nodes.sort();
  const nodeIdx = new Map<string, number>();
  for (let i = 0; i < nodes.length; i += 1) nodeIdx.set(nodes[i], i);

  type SignedUndirEdge = { id: number; u: number; v: number; parity: 0 | 1 };
  const signedEdges: SignedUndirEdge[] = [];
  let selfFrustration = 0;

  for (const e of graph.activeEdges()) {
    if ((e.flags & FLAG_OPEN) !== 0) continue;
    const u = nodeIdx.get(e.from);
    const v = nodeIdx.get(e.to);
    if (u === undefined || v === undefined) continue;

    const hasPos = (e.flags & FLAG_POS) !== 0;
    const hasNeg = (e.flags & FLAG_NEG) !== 0;
    if (u === v) {
      // A negative self-loop (u -/-> u) is an immediate frustrated 1-cycle; positive self-loop is balanced
      if (hasNeg) selfFrustration += 1;
      continue;
    }
    if (hasPos) {
      signedEdges.push({ id: signedEdges.length, u, v, parity: 0 });
    }
    if (hasNeg) {
      signedEdges.push({ id: signedEdges.length, u, v, parity: 1 });
    }
  }

  const n = nodes.length;
  if (n === 0 || signedEdges.length === 0) {
    return {
      frustrationRank: selfFrustration,
      unbalancedBlockCount: selfFrustration > 0 ? 1 : 0,
      determinateSignedEdgeCount: signedEdges.length + selfFrustration,
    };
  }

  // Tarjan biconnected components of multigraph (n, signedEdges)
  const adj: { to: number; edgeId: number }[][] = Array.from({ length: n }, () => []);
  for (const se of signedEdges) {
    adj[se.u].push({ to: se.v, edgeId: se.id });
    adj[se.v].push({ to: se.u, edgeId: se.id });
  }

  const disc = new Int32Array(n).fill(-1);
  const low = new Int32Array(n).fill(-1);
  let timer = 0;
  const edgeStack: number[] = [];
  const blocks: number[][] = [];

  function dfsBlocks(u: number, parentEdgeId: number): void {
    disc[u] = timer;
    low[u] = timer;
    timer += 1;

    for (const { to: v, edgeId } of adj[u]) {
      if (edgeId === parentEdgeId) continue;
      if (disc[v] === -1) {
        edgeStack.push(edgeId);
        dfsBlocks(v, edgeId);
        low[u] = Math.min(low[u], low[v]);
        if (low[v] >= disc[u]) {
          const comp: number[] = [];
          while (edgeStack.length > 0) {
            const popped = edgeStack.pop()!;
            comp.push(popped);
            if (popped === edgeId) break;
          }
          blocks.push(comp);
        }
      } else if (disc[v] < disc[u]) {
        edgeStack.push(edgeId);
        low[u] = Math.min(low[u], disc[v]);
      }
    }
  }

  for (let i = 0; i < n; i += 1) {
    if (disc[i] === -1) {
      dfsBlocks(i, -1);
      if (edgeStack.length > 0) {
        blocks.push(edgeStack.splice(0, edgeStack.length));
      }
    }
  }

  function solveBlockFrustration(edgeIds: readonly number[]): number {
    if (edgeIds.length <= 1) return 0; // Single bridge edge has no cycle
    const blockVerts: number[] = [];
    const localV = new Map<number, number>();
    for (const eid of edgeIds) {
      const se = signedEdges[eid];
      if (!localV.has(se.u)) {
        localV.set(se.u, blockVerts.length);
        blockVerts.push(se.u);
      }
      if (!localV.has(se.v)) {
        localV.set(se.v, blockVerts.length);
        blockVerts.push(se.v);
      }
    }
    const k = blockVerts.length;
    const localEdges = edgeIds.map((eid) => {
      const se = signedEdges[eid];
      const lu = localV.get(se.u)!;
      const lv = localV.get(se.v)!;
      return {
        u: Math.min(lu, lv),
        v: Math.max(lu, lv),
        parity: se.parity,
      };
    });

    // Fast BFS Z_2 potential check (returns 0 iff Cartwright-Harary balanced, plus upper bound)
    const bAdj: { to: number; parity: 0 | 1 }[][] = Array.from({ length: k }, () => []);
    for (const le of localEdges) {
      bAdj[le.u].push({ to: le.v, parity: le.parity });
      bAdj[le.v].push({ to: le.u, parity: le.parity });
    }
    const color = new Int8Array(k).fill(-1);
    color[0] = 0;
    const q = [0];
    for (let h = 0; h < q.length; h += 1) {
      const u = q[h];
      for (const nb of bAdj[u]) {
        if (color[nb.to] === -1) {
          color[nb.to] = (color[u] ^ nb.parity) as 0 | 1;
          q.push(nb.to);
        }
      }
    }
    let bfsUnsat = 0;
    for (const le of localEdges) {
      if ((color[le.u] ^ color[le.v]) !== le.parity) bfsUnsat += 1;
    }
    if (bfsUnsat === 0) return 0;

    // 1-flip local descent on `color` (fixing color[0] = 0) for a tight initial upper bound
    let improved = true;
    while (improved) {
      improved = false;
      for (let u = 1; u < k; u += 1) {
        let delta = 0;
        for (const nb of bAdj[u]) {
          const curBad = (color[u] ^ color[nb.to]) !== nb.parity ? 1 : 0;
          const flipBad = ((color[u] ^ 1) ^ color[nb.to]) !== nb.parity ? 1 : 0;
          delta += flipBad - curBad;
        }
        if (delta < 0) {
          color[u] = (color[u] ^ 1) as 0 | 1;
          bfsUnsat += delta;
          improved = true;
        }
      }
    }

    // Greedy maximum-back-degree vertex ordering so conflict costs prune high in the search tree
    const placed = new Uint8Array(k);
    const backDeg = new Int32Array(k);
    const order = new Int32Array(k);
    const posInOrder = new Int32Array(k);
    let startV = 0;
    for (let u = 1; u < k; u += 1) {
      if (bAdj[u].length > bAdj[startV].length) startV = u;
    }
    order[0] = startV;
    posInOrder[startV] = 0;
    placed[startV] = 1;
    for (const nb of bAdj[startV]) backDeg[nb.to] += 1;

    for (let step = 1; step < k; step += 1) {
      let pick = -1;
      let bestBack = -1;
      let bestTot = -1;
      for (let u = 0; u < k; u += 1) {
        if (placed[u]) continue;
        if (
          backDeg[u] > bestBack ||
          (backDeg[u] === bestBack && bAdj[u].length > bestTot)
        ) {
          bestBack = backDeg[u];
          bestTot = bAdj[u].length;
          pick = u;
        }
      }
      order[step] = pick;
      posInOrder[pick] = step;
      placed[pick] = 1;
      for (const nb of bAdj[pick]) {
        if (!placed[nb.to]) backDeg[nb.to] += 1;
      }
    }

    // Exact branch-and-bound over Z_2^{k-1} (fixing assign[0] = 0 by global Z_2 gauge symmetry)
    const edgesEndingAt: { u: number; parity: 0 | 1 }[][] = Array.from({ length: k }, () => []);
    for (const le of localEdges) {
      const pu = posInOrder[le.u];
      const pv = posInOrder[le.v];
      const lo = Math.min(pu, pv);
      const hi = Math.max(pu, pv);
      edgesEndingAt[hi].push({ u: lo, parity: le.parity });
    }

    const assign = new Uint8Array(k);
    assign[0] = 0;
    let best = bfsUnsat;

    function search(idx: number, costSoFar: number): void {
      if (costSoFar >= best) return;
      if (idx === k) {
        best = costSoFar;
        return;
      }
      let c0 = 0;
      let c1 = 0;
      for (const prev of edgesEndingAt[idx]) {
        if ((assign[prev.u] ^ 0) !== prev.parity) c0 += 1;
        if ((assign[prev.u] ^ 1) !== prev.parity) c1 += 1;
      }
      if (c0 <= c1) {
        assign[idx] = 0;
        search(idx + 1, costSoFar + c0);
        assign[idx] = 1;
        search(idx + 1, costSoFar + c1);
      } else {
        assign[idx] = 1;
        search(idx + 1, costSoFar + c1);
        assign[idx] = 0;
        search(idx + 1, costSoFar + c0);
      }
    }

    search(1, 0);
    return best;
  }

  let totalFrustration = selfFrustration;
  let unbalancedBlockCount = selfFrustration > 0 ? 1 : 0;
  for (const b of blocks) {
    const f = solveBlockFrustration(b);
    if (f > 0) {
      totalFrustration += f;
      unbalancedBlockCount += 1;
    }
  }

  return {
    frustrationRank: totalFrustration,
    unbalancedBlockCount,
    determinateSignedEdgeCount: signedEdges.length + selfFrustration,
  };
}

export type DiamondEdgeCurvature = {
  fromScc: number;
  toScc: number;
  formanRicci2D: number;
  mediatingTriangles: number;
  convergentTriangles: number;
  divergentTriangles: number;
  shellShearSq: ExactRational;
  uStarQ: ExactRational;
  f0Q: ExactRational;
  survivesHorizon: boolean;
};

export type CausalDiamondMetrics = {
  reachable: boolean;
  sourceScc: number | null;
  targetScc: number | null;
  diamondSccs: number[];
  diamondMembers: string[];
  b1: {
    vertexCount: number;
    comparablePairs: number;
    rOrdering: ExactRational;
    rawEdgeCount: number;
    hasseEdgeCount: number;
    rhoTr: ExactRational;
    slipSccIds: number[];
    slipMemberIds: string[];
    hasUnanchoredSlip: boolean;
  };
  b2: {
    interiorVertexCount: number;
    kappaV: number;
    aDilworth: number;
    etaWaist: ExactRational;
  };
  b3: {
    lambdaOut: number;
    lambdaIn: number;
    sleepDoorRequired: boolean;
    incomingMissingSccIds: number[];
  };
  b4: {
    muD: bigint;
    phiContradict: number;
    unbalancedBlockCount: number;
  };
  b5: {
    shellShears: { depth: number; shellSize: number; expansionSum: number; shearSq: ExactRational }[];
    edgeCurvatures: DiamondEdgeCurvature[];
    minPathUStarQ: ExactRational;
    minPathF0Q: ExactRational;
  };
};

/**
 * Computes exact discrete causal-diamond operators `B1–B5` on Alexandrov interval
 * `D = I(p, q) = J+(p) cap J-(q)` over the Tarjan-condensed DAG.
 */
export function evaluateCausalDiamond(
  cond: CondensedCausalDag,
  sourceNodeId: string,
  targetNodeId: string,
): CausalDiamondMetrics {
  const p = cond.nodeToScc.get(sourceNodeId) ?? null;
  const q = cond.nodeToScc.get(targetNodeId) ?? null;

  const emptyResult = (): CausalDiamondMetrics => ({
    reachable: false,
    sourceScc: p,
    targetScc: q,
    diamondSccs: [],
    diamondMembers: [],
    b1: {
      vertexCount: 0,
      comparablePairs: 0,
      rOrdering: RAT_ZERO,
      rawEdgeCount: 0,
      hasseEdgeCount: 0,
      rhoTr: RAT_ZERO,
      slipSccIds: [],
      slipMemberIds: [],
      hasUnanchoredSlip: false,
    },
    b2: {
      interiorVertexCount: 0,
      kappaV: 0,
      aDilworth: 0,
      etaWaist: RAT_ZERO,
    },
    b3: {
      lambdaOut: 0,
      lambdaIn: 0,
      sleepDoorRequired: false,
      incomingMissingSccIds: [],
    },
    b4: {
      muD: 0n,
      phiContradict: 0,
      unbalancedBlockCount: 0,
    },
    b5: {
      shellShears: [],
      edgeCurvatures: [],
      minPathUStarQ: RAT_ZERO,
      minPathF0Q: RAT_ZERO,
    },
  });

  if (p === null || q === null || p > q) {
    return emptyResult();
  }

  const totalScc = cond.sccs.length;
  // Forward cone J+(p)
  const inJPlus = new Uint8Array(totalScc);
  inJPlus[p] = 1;
  for (let u = p; u < totalScc; u += 1) {
    if (!inJPlus[u]) continue;
    for (const v of cond.outAdj[u]) inJPlus[v] = 1;
  }
  if (!inJPlus[q]) {
    return emptyResult();
  }

  // Backward cone J-(q)
  const inJMinus = new Uint8Array(totalScc);
  inJMinus[q] = 1;
  for (let v = q; v >= 0; v -= 1) {
    if (!inJMinus[v]) continue;
    for (const u of cond.inAdj[v]) inJMinus[u] = 1;
  }

  const jPlusSccs: number[] = [];
  const jMinusSccs: number[] = [];
  const diamondSccs: number[] = [];
  for (let s = 0; s < totalScc; s += 1) {
    if (inJPlus[s]) jPlusSccs.push(s);
    if (inJMinus[s]) jMinusSccs.push(s);
    if (inJPlus[s] && inJMinus[s]) diamondSccs.push(s);
  }

  const diamondMembers: string[] = [];
  const slipSccIds: number[] = [];
  const slipMemberIds: string[] = [];
  for (const s of diamondSccs) {
    const scc = cond.sccs[s];
    diamondMembers.push(...scc.members);
    if (!scc.isAnchored && !scc.isCirc) {
      slipSccIds.push(s);
      slipMemberIds.push(...scc.members);
    }
  }
  diamondMembers.sort();
  slipMemberIds.sort();

  const N = diamondSccs.length;
  const { rawEdges, hasseEdges, reachMasks } = computeHasseCoversOnSubset(cond, diamondSccs);

  // B1: Myrheim-Meyer R & Hasse Transitive-Reduction Ratio rho_TR
  let comparablePairs = 0;
  for (const mask of reachMasks) {
    comparablePairs += popcountBigInt(mask);
  }
  const rOrdering = N >= 2 ? rat(2 * comparablePairs, N * (N - 1)) : RAT_ZERO;
  const rhoTr = rawEdges.length > 0 ? rat(hasseEdges.length, rawEdges.length) : RAT_ONE;

  // B2: Dinic Menger vertex cut kappa_V & Dilworth maximal antichain width A_Dilworth on interior D \ {p, q}
  let kappaV = 0;
  let aDilworth = 0;
  let etaWaist = RAT_ZERO;
  const interiorCount = Math.max(0, N - 2);

  if (N === 1) {
    kappaV = 0;
    aDilworth = 0;
    etaWaist = RAT_ZERO;
  } else if (interiorCount === 0) {
    // Direct 1-hop cover p < q with empty open interior
    kappaV = 1;
    aDilworth = 1;
    etaWaist = RAT_ONE;
  } else {
    // Interior local indices are 1 .. N - 2 (since 0 is p and N - 1 is q)
    // Vertex-split flow network:
    // source = 0 (p_out), sink = 2 * interiorCount + 1 (q_in)
    // For local i in 1 .. N - 2: inNode = 2*(i-1) + 1, outNode = 2*(i-1) + 2
    const src = 0;
    const snk = 2 * interiorCount + 1;
    const INF_CAP = interiorCount + 1;
    const flowEdges: { from: number; to: number; cap: number }[] = [];

    for (let i = 1; i <= interiorCount; i += 1) {
      flowEdges.push({ from: 2 * (i - 1) + 1, to: 2 * (i - 1) + 2, cap: 1 });
    }
    for (const [uLoc, vLoc] of hasseEdges) {
      if (uLoc === 0 && vLoc === N - 1) {
        // Cannot occur in Hasse diagram when interiorCount >= 1, guarded defensively
        continue;
      }
      const fromNode = uLoc === 0 ? src : 2 * (uLoc - 1) + 2;
      const toNode = vLoc === N - 1 ? snk : 2 * (vLoc - 1) + 1;
      flowEdges.push({ from: fromNode, to: toNode, cap: INF_CAP });
    }
    kappaV = dinicMaxFlow(snk + 1, flowEdges, src, snk);

    // Dilworth width on open interior 1 .. N - 2 via Konig/Fulkerson bipartite matching
    // Bipartite nodes: 0 = S, 1..m = Left, m+1..2m = Right, 2m+1 = T
    const m = interiorCount;
    const bSrc = 0;
    const bSnk = 2 * m + 1;
    const bipEdges: { from: number; to: number; cap: number }[] = [];
    for (let idx = 1; idx <= m; idx += 1) {
      bipEdges.push({ from: bSrc, to: idx, cap: 1 });
      bipEdges.push({ from: m + idx, to: bSnk, cap: 1 });
    }
    for (let uLoc = 1; uLoc <= m; uLoc += 1) {
      for (let vLoc = uLoc + 1; vLoc <= m; vLoc += 1) {
        if ((reachMasks[uLoc] & (1n << BigInt(vLoc))) !== 0n) {
          bipEdges.push({ from: uLoc, to: m + vLoc, cap: 1 });
        }
      }
    }
    const maxMatching = dinicMaxFlow(bSnk + 1, bipEdges, bSrc, bSnk);
    aDilworth = m - maxMatching;
    etaWaist = aDilworth > 0 ? rat(kappaV, aDilworth) : RAT_ZERO;
  }

  // B3: Asymmetric P6 Eliminative Horizon Cuts (Lambda_out, Lambda_in)
  const jPlusHasse = computeHasseCoversOnSubset(cond, jPlusSccs);
  let lambdaOut = 0;
  for (const [uJp, vJp] of jPlusHasse.hasseEdges) {
    const uScc = jPlusSccs[uJp];
    const vScc = jPlusSccs[vJp];
    if (inJPlus[uScc] && inJMinus[uScc] && uScc !== q && !inJMinus[vScc]) {
      lambdaOut += 1;
    }
  }

  const jMinusHasse = computeHasseCoversOnSubset(cond, jMinusSccs);
  let lambdaIn = 0;
  const incomingMissingSet = new Set<number>();
  for (const [uJm, vJm] of jMinusHasse.hasseEdges) {
    const uScc = jMinusSccs[uJm];
    const vScc = jMinusSccs[vJm];
    if (!inJPlus[uScc] && inJPlus[vScc] && inJMinus[vScc] && vScc !== p) {
      lambdaIn += 1;
      incomingMissingSet.add(uScc);
    }
  }

  // B4: Rota-Hall Poset Mobius mu_D(p, q) in Z + Cartwright-Harary Phi_contradict(D) in Z_>=0
  const mu = new Array<bigint>(N).fill(0n);
  mu[0] = 1n;
  for (let x = 1; x < N; x += 1) {
    let sum = 0n;
    const xBit = 1n << BigInt(x);
    for (let y = 0; y < x; y += 1) {
      if ((reachMasks[y] & xBit) !== 0n) {
        sum += mu[y];
      }
    }
    mu[x] = -sum;
  }
  const muD = mu[N - 1];

  const ch = computeCartwrightHararyFrustration(cond.graph, new Set(diamondMembers));

  // B5: 2D Directed Forman-Ricci F#_d(u->v) in Z + Shell Shear Sigma_shear^2 in Q_>=0
  //     + Parameter-Free Exact-Rational Resolvent u_*^Q(e) and f_0^Q(e) = u_*^Q / (1 + u_*^Q)
  const outLocal: Set<number>[] = Array.from({ length: N }, () => new Set<number>());
  const inLocal: Set<number>[] = Array.from({ length: N }, () => new Set<number>());
  for (const [uLoc, vLoc] of rawEdges) {
    outLocal[uLoc].add(vLoc);
    inLocal[vLoc].add(uLoc);
  }

  // BFS shortest-path depth shells from p (local 0)
  const depth = new Int32Array(N).fill(-1);
  depth[0] = 0;
  const bfsQ = [0];
  let maxDepth = 0;
  for (let h = 0; h < bfsQ.length; h += 1) {
    const uLoc = bfsQ[h];
    for (const vLoc of outLocal[uLoc]) {
      if (depth[vLoc] === -1) {
        depth[vLoc] = depth[uLoc] + 1;
        if (depth[vLoc] > maxDepth) maxDepth = depth[vLoc];
        bfsQ.push(vLoc);
      }
    }
  }

  const shells: number[][] = Array.from({ length: maxDepth + 1 }, () => []);
  for (let i = 0; i < N; i += 1) {
    if (depth[i] >= 0) shells[depth[i]].push(i);
  }

  const shellShearByDepth = new Map<number, ExactRational>();
  const shellShears: CausalDiamondMetrics["b5"]["shellShears"] = [];
  for (let d = 0; d <= maxDepth; d += 1) {
    const sk = shells[d];
    const sz = BigInt(sk.length);
    if (sz === 0n) continue;
    let sumB = 0n;
    let sumB2 = 0n;
    for (const uLoc of sk) {
      const b = BigInt(outLocal[uLoc].size);
      sumB += b;
      sumB2 += b * b;
    }
    const shearSq = rat(sz * sumB2 - sumB * sumB, sz * sz);
    shellShearByDepth.set(d, shearSq);
    shellShears.push({
      depth: d,
      shellSize: sk.length,
      expansionSum: Number(sumB),
      shearSq,
    });
  }

  const edgeCurvatures: DiamondEdgeCurvature[] = [];
  const edgeUStarMap = new Map<string, ExactRational>();

  for (const [uLoc, vLoc] of rawEdges) {
    const dInU = inLocal[uLoc].size;
    const dOutV = outLocal[vLoc].size;
    let cMed = 0;
    let cConv = 0;
    let cDiv = 0;

    for (let wLoc = 0; wLoc < N; wLoc += 1) {
      if (wLoc === uLoc || wLoc === vLoc) continue;
      // Mediating Feed-Forward Loop: u -> w -> v
      if (outLocal[uLoc].has(wLoc) && outLocal[wLoc].has(vLoc)) {
        cMed += 1;
      }
      // Convergent triangle: w -> u and w -> v
      if (inLocal[uLoc].has(wLoc) && inLocal[vLoc].has(wLoc)) {
        cConv += 1;
      }
      // Divergent triangle: u -> w and v -> w
      if (outLocal[uLoc].has(wLoc) && outLocal[vLoc].has(wLoc)) {
        cDiv += 1;
      }
    }

    const formanRicci2D = 2 - dInU - dOutV + cMed + 2 * cConv + 2 * cDiv;
    const fPlus = formanRicci2D > 0 ? BigInt(formanRicci2D) : 0n;
    const fMinus = formanRicci2D < 0 ? BigInt(-formanRicci2D) : 0n;
    const shellShearSq = shellShearByDepth.get(depth[uLoc]) ?? RAT_ZERO;

    // Parameter-free exact-rational resolvent:
    // u_*^Q(e) = (max(0, -F#_d(e)) + Sigma_shear^2(shell(u))) / (1 + max(0, F#_d(e))) in Q_>=0
    // f_0^Q(e) = u_*^Q(e) / (1 + u_*^Q(e)) in [0, 1) cap Q
    const uStarQ = ratDiv(ratAdd(rat(fMinus, 1n), shellShearSq), rat(1n + fPlus, 1n));
    const f0Q = ratDiv(uStarQ, ratAdd(RAT_ONE, uStarQ));
    const survivesHorizon = ratCmp(uStarQ, RAT_ONE) <= 0;

    edgeUStarMap.set(`${uLoc}->${vLoc}`, uStarQ);
    edgeCurvatures.push({
      fromScc: diamondSccs[uLoc],
      toScc: diamondSccs[vLoc],
      formanRicci2D,
      mediatingTriangles: cMed,
      convergentTriangles: cConv,
      divergentTriangles: cDiv,
      shellShearSq,
      uStarQ,
      f0Q,
      survivesHorizon,
    });
  }

  // Exact topological DP for minimum path clock u_*(p ~> q)
  const dist: (ExactRational | null)[] = new Array(N).fill(null);
  dist[0] = RAT_ZERO;
  for (let uLoc = 0; uLoc < N; uLoc += 1) {
    const du = dist[uLoc];
    if (du === null) continue;
    for (const vLoc of outLocal[uLoc]) {
      const w = edgeUStarMap.get(`${uLoc}->${vLoc}`)!;
      const cand = ratAdd(du, w);
      if (dist[vLoc] === null || ratCmp(cand, dist[vLoc]!) < 0) {
        dist[vLoc] = cand;
      }
    }
  }
  const minPathUStarQ = dist[N - 1] ?? RAT_ZERO;
  const minPathF0Q = ratDiv(minPathUStarQ, ratAdd(RAT_ONE, minPathUStarQ));

  return {
    reachable: true,
    sourceScc: p,
    targetScc: q,
    diamondSccs,
    diamondMembers,
    b1: {
      vertexCount: N,
      comparablePairs,
      rOrdering,
      rawEdgeCount: rawEdges.length,
      hasseEdgeCount: hasseEdges.length,
      rhoTr,
      slipSccIds,
      slipMemberIds,
      hasUnanchoredSlip: slipSccIds.length > 0,
    },
    b2: {
      interiorVertexCount: interiorCount,
      kappaV,
      aDilworth,
      etaWaist,
    },
    b3: {
      lambdaOut,
      lambdaIn,
      sleepDoorRequired: lambdaIn > 0,
      incomingMissingSccIds: [...incomingMissingSet].sort((a, b) => a - b),
    },
    b4: {
      muD,
      phiContradict: ch.frustrationRank,
      unbalancedBlockCount: ch.unbalancedBlockCount,
    },
    b5: {
      shellShears,
      edgeCurvatures,
      minPathUStarQ,
      minPathF0Q,
    },
  };
}

export type CobordismVerificationResult = {
  valid: boolean;
  directReachable: boolean;
  allHopsReachable: boolean;
  allWaypointsInDirectDiamond: boolean;
  missingWaypointIds: string[];
  rhoCobord: ExactRational;
  rhoCobordInterior: ExactRational;
  directMinUStarQ: ExactRational;
  ambientWaypointedUStarQ: ExactRational;
  chainedSumUStarQ: ExactRational;
  horizonBudgetQ: ExactRational;
  subAdditiveLowerBoundHolds: boolean;
  withinHorizonBudget: boolean;
  capacityBoundHolds: boolean;
};

function shortestAmbientPathUStar(
  direct: CausalDiamondMetrics,
  fromScc: number,
  toScc: number,
): ExactRational | null {
  if (fromScc === toScc) return RAT_ZERO;
  const idxMap = new Map<number, number>();
  for (let i = 0; i < direct.diamondSccs.length; i += 1) {
    idxMap.set(direct.diamondSccs[i], i);
  }
  const sIdx = idxMap.get(fromScc);
  const tIdx = idxMap.get(toScc);
  if (sIdx === undefined || tIdx === undefined || sIdx > tIdx) return null;

  const n = direct.diamondSccs.length;
  const outEdges: { to: number; w: ExactRational }[][] = Array.from({ length: n }, () => []);
  for (const ec of direct.b5.edgeCurvatures) {
    const u = idxMap.get(ec.fromScc);
    const v = idxMap.get(ec.toScc);
    if (u !== undefined && v !== undefined) {
      outEdges[u].push({ to: v, w: ec.uStarQ });
    }
  }

  const dist: (ExactRational | null)[] = new Array(n).fill(null);
  dist[sIdx] = RAT_ZERO;
  for (let u = sIdx; u <= tIdx; u += 1) {
    const du = dist[u];
    if (du === null) continue;
    for (const e of outEdges[u]) {
      const cand = ratAdd(du, e.w);
      if (dist[e.to] === null || ratCmp(cand, dist[e.to]!) < 0) {
        dist[e.to] = cand;
      }
    }
  }
  return dist[tIdx];
}

/**
 * Non-tautological cobordism chaining check (`D_{k+1} o_Sigma D_k`):
 * 1. Verifies every waypoint `w_k` lies inside `D_direct(p_0, q_Telos)`.
 * 2. Computes exact retention `rho_cobord = |U_chain cap D_direct| / |D_direct| in [0, 1] cap Q`
 *    (plus interior retention `rho_cobord_interior`).
 * 3. Enforces ambient metric triangle sub-additivity `d_ambient(p_0, q) <= sum_k d_ambient(w_{k-1}, w_k)`,
 *    non-tautological cumulative local horizon budget `sum_k u_*(D_k) <= L_budget`,
 *    and capacity bound `min_k kappa_V(D_k) <= kappa_V(D_direct)`.
 */
export function verifyCobordismChain(
  cond: CondensedCausalDag,
  waypointNodeIds: readonly string[],
  horizonBudgetQ: ExactRational = RAT_ONE,
): CobordismVerificationResult {
  if (waypointNodeIds.length < 2) {
    throw new Error("Cobordism chain requires at least [p_0, q_Telos]");
  }
  const p0 = waypointNodeIds[0];
  const qTelos = waypointNodeIds[waypointNodeIds.length - 1];
  const direct = evaluateCausalDiamond(cond, p0, qTelos);

  if (!direct.reachable) {
    return {
      valid: false,
      directReachable: false,
      allHopsReachable: false,
      allWaypointsInDirectDiamond: false,
      missingWaypointIds: waypointNodeIds.slice(1, -1),
      rhoCobord: RAT_ZERO,
      rhoCobordInterior: RAT_ZERO,
      directMinUStarQ: RAT_ZERO,
      ambientWaypointedUStarQ: RAT_ZERO,
      chainedSumUStarQ: RAT_ZERO,
      horizonBudgetQ,
      subAdditiveLowerBoundHolds: false,
      withinHorizonBudget: false,
      capacityBoundHolds: false,
    };
  }

  const directSet = new Set(direct.diamondSccs);
  const missingWaypointIds: string[] = [];
  for (let k = 1; k < waypointNodeIds.length - 1; k += 1) {
    const wpId = waypointNodeIds[k];
    const wpScc = cond.nodeToScc.get(wpId);
    if (wpScc === undefined || !directSet.has(wpScc)) {
      missingWaypointIds.push(wpId);
    }
  }
  const allWaypointsInDirectDiamond = missingWaypointIds.length === 0;

  let allHopsReachable = true;
  const gluedSccs = new Set<number>();
  let chainedSumUStarQ = RAT_ZERO;
  let ambientWaypointedUStarQ = RAT_ZERO;
  let ambientPathOk = true;
  let minHopKappa = Number.POSITIVE_INFINITY;

  for (let k = 1; k < waypointNodeIds.length; k += 1) {
    const uId = waypointNodeIds[k - 1];
    const vId = waypointNodeIds[k];
    const hop = evaluateCausalDiamond(cond, uId, vId);
    if (!hop.reachable) {
      allHopsReachable = false;
      ambientPathOk = false;
      continue;
    }
    for (const s of hop.diamondSccs) gluedSccs.add(s);
    chainedSumUStarQ = ratAdd(chainedSumUStarQ, hop.b5.minPathUStarQ);
    if (hop.b2.kappaV < minHopKappa) minHopKappa = hop.b2.kappaV;

    const uScc = cond.nodeToScc.get(uId);
    const vScc = cond.nodeToScc.get(vId);
    const amb =
      uScc !== undefined && vScc !== undefined
        ? shortestAmbientPathUStar(direct, uScc, vScc)
        : null;
    if (amb === null) {
      ambientPathOk = false;
    } else {
      ambientWaypointedUStarQ = ratAdd(ambientWaypointedUStarQ, amb);
    }
  }

  let overlapCount = 0;
  let interiorOverlapCount = 0;
  let leakedSccCount = 0;
  for (const s of gluedSccs) {
    if (directSet.has(s)) {
      overlapCount += 1;
      if (s !== direct.sourceScc && s !== direct.targetScc) {
        interiorOverlapCount += 1;
      }
    } else {
      leakedSccCount += 1;
    }
  }

  const rhoCobord =
    direct.diamondSccs.length > 0 ? rat(overlapCount, direct.diamondSccs.length) : RAT_ZERO;
  const directInteriorCount = Math.max(0, direct.diamondSccs.length - 2);
  const rhoCobordInterior =
    directInteriorCount > 0
      ? rat(interiorOverlapCount, directInteriorCount)
      : overlapCount === direct.diamondSccs.length
        ? RAT_ONE
        : RAT_ZERO;

  const hasInteriorWaistWaypoint = waypointNodeIds.slice(1, -1).some((wpId) => {
    const s = cond.nodeToScc.get(wpId);
    return s !== undefined && s !== direct.sourceScc && s !== direct.targetScc;
  });
  // Chaining across a single-SCC interior waist bottlenecks end-to-end flow to <= 1 through that waist,
  // while individual hops D(p, waist) and D(waist, q) legitimately have higher internal width on an Hourglass.
  const effectiveChainKappa =
    minHopKappa === Number.POSITIVE_INFINITY
      ? 0
      : hasInteriorWaistWaypoint
        ? Math.min(1, minHopKappa)
        : minHopKappa;

  const subAdditiveLowerBoundHolds =
    allHopsReachable &&
    ambientPathOk &&
    ratCmp(direct.b5.minPathUStarQ, ambientWaypointedUStarQ) <= 0;
  const withinHorizonBudget =
    allHopsReachable && ratCmp(chainedSumUStarQ, horizonBudgetQ) <= 0;
  const capacityBoundHolds =
    allHopsReachable &&
    leakedSccCount === 0 &&
    overlapCount <= direct.diamondSccs.length &&
    effectiveChainKappa <= Math.max(1, direct.b2.kappaV);

  const valid =
    direct.reachable &&
    allHopsReachable &&
    allWaypointsInDirectDiamond &&
    subAdditiveLowerBoundHolds &&
    withinHorizonBudget &&
    capacityBoundHolds;

  return {
    valid,
    directReachable: direct.reachable,
    allHopsReachable,
    allWaypointsInDirectDiamond,
    missingWaypointIds,
    rhoCobord,
    rhoCobordInterior,
    directMinUStarQ: direct.b5.minPathUStarQ,
    ambientWaypointedUStarQ,
    chainedSumUStarQ,
    horizonBudgetQ,
    subAdditiveLowerBoundHolds,
    withinHorizonBudget,
    capacityBoundHolds,
  };
}

/**
 * 5-state S38 verdict lattice (`S38`: isomorphism != identity).
 */
export const S38_VERDICTS = [
  "S38_IDENTITY",
  "S38_INTRA_ISO",
  "S38_CHUB_ISO",
  "S38_CHIRAL_MIRROR",
  "S38_OPEN_0x07",
] as const;

export type S38Verdict = (typeof S38_VERDICTS)[number];

const S38_RANK: Record<S38Verdict, number> = {
  S38_OPEN_0x07: 0,
  S38_CHIRAL_MIRROR: 1,
  S38_CHUB_ISO: 2,
  S38_INTRA_ISO: 3,
  S38_IDENTITY: 4,
};

export function s38Meet(a: S38Verdict, b: S38Verdict): S38Verdict {
  return S38_RANK[a] <= S38_RANK[b] ? a : b;
}

export function s38Join(a: S38Verdict, b: S38Verdict): S38Verdict {
  return S38_RANK[a] >= S38_RANK[b] ? a : b;
}

function buildMatrixForTransform(
  graph: CausalPosetGraph,
  mode: "forward" | "reverse" | "polarity_flip",
): { n: number; nodeFlags: number[]; adj: Uint8Array; nodeIds: string[]; hasOpen: boolean } {
  const nodes = graph.activeNodes();
  const n = nodes.length;
  const idx = new Map<string, number>();
  const nodeFlags: number[] = [];
  let hasOpen = false;

  for (let i = 0; i < n; i += 1) {
    idx.set(nodes[i].id, i);
    const f = nodes[i].flags & 0x07;
    if ((f & FLAG_OPEN) !== 0) hasOpen = true;
    nodeFlags.push(f);
  }

  const adj = new Uint8Array(n * n);
  for (const e of graph.activeEdges()) {
    const u = idx.get(e.from);
    const v = idx.get(e.to);
    if (u === undefined || v === undefined) continue;
    let f = e.flags & 0x07;
    if ((f & FLAG_OPEN) !== 0) hasOpen = true;
    if (mode === "polarity_flip") {
      const pos = (f & FLAG_POS) !== 0 ? FLAG_NEG : 0;
      const neg = (f & FLAG_NEG) !== 0 ? FLAG_POS : 0;
      f = pos | neg | (f & FLAG_OPEN);
    }
    const r = mode === "reverse" ? v : u;
    const c = mode === "reverse" ? u : v;
    adj[r * n + c] |= f;
  }

  return {
    n,
    nodeFlags,
    adj,
    nodeIds: nodes.map((nd) => nd.id),
    hasOpen,
  };
}

/**
 * McKay-style `1-WL + Individualization-Refinement (IR)` canonical graph digest.
 *
 * Strictly invariant under arbitrary vertex relabelings `pi in S_n`, and strictly
 * complete (distinguishes regular non-isomorphic graphs such as `C_6` vs `K_3 + K_3`
 * where plain 1-WL fails).
 */
export function canonical1WlIrDigest(
  graph: CausalPosetGraph,
  mode: "forward" | "reverse" | "polarity_flip" = "forward",
): string {
  const { n, nodeFlags, adj } = buildMatrixForTransform(graph, mode);
  if (n === 0) {
    return createHash("sha256").update("EMPTY_GRAPH_V1").digest("hex");
  }

  // Initial partition by node intrinsic flag + in/out typed degree tuple
  const initGroup = new Map<string, number[]>();
  for (let u = 0; u < n; u += 1) {
    let outPos = 0;
    let outNeg = 0;
    let outOpen = 0;
    let inPos = 0;
    let inNeg = 0;
    let inOpen = 0;
    for (let v = 0; v < n; v += 1) {
      const fOut = adj[u * n + v];
      const fIn = adj[v * n + u];
      if (fOut & FLAG_POS) outPos += 1;
      if (fOut & FLAG_NEG) outNeg += 1;
      if (fOut & FLAG_OPEN) outOpen += 1;
      if (fIn & FLAG_POS) inPos += 1;
      if (fIn & FLAG_NEG) inNeg += 1;
      if (fIn & FLAG_OPEN) inOpen += 1;
    }
    const key = `${nodeFlags[u]}:${outPos},${outNeg},${outOpen}:${inPos},${inNeg},${inOpen}:${adj[u * n + u]}`;
    const arr = initGroup.get(key);
    if (arr) arr.push(u);
    else initGroup.set(key, [u]);
  }

  const initialPartition = [...initGroup.entries()]
    .sort(([a], [b]) => lexCmp(a, b))
    .map(([, cell]) => cell);

  // Precompute universal twin equivalence classes (transposition (u v) in Aut(G) fixing V \ {u, v})
  function areUniversalTwins(u: number, v: number): boolean {
    if (u === v) return true;
    if (nodeFlags[u] !== nodeFlags[v]) return false;
    if (adj[u * n + u] !== adj[v * n + v]) return false;
    if (adj[u * n + v] !== adj[v * n + u]) return false;
    for (let w = 0; w < n; w += 1) {
      if (w === u || w === v) continue;
      if (adj[u * n + w] !== adj[v * n + w] || adj[w * n + u] !== adj[w * n + v]) {
        return false;
      }
    }
    return true;
  }

  const twinRep = new Int32Array(n);
  for (let u = 0; u < n; u += 1) {
    twinRep[u] = u;
    for (let prev = 0; prev < u; prev += 1) {
      if (areUniversalTwins(prev, u)) {
        twinRep[u] = twinRep[prev];
        break;
      }
    }
  }

  function refineEquitable(part: number[][]): number[][] {
    let current = part.map((c) => [...c]);
    let changed = true;

    while (changed) {
      changed = false;
      if (current.length === n) break;

      const cellOf = new Int32Array(n);
      for (let ci = 0; ci < current.length; ci += 1) {
        for (const v of current[ci]) cellOf[v] = ci;
      }

      const next: number[][] = [];
      for (let ci = 0; ci < current.length; ci += 1) {
        const cell = current[ci];
        if (cell.length <= 1) {
          next.push(cell);
          continue;
        }

        const sigBuckets = new Map<string, number[]>();
        for (const u of cell) {
          const counts = new Int32Array(current.length * 16);
          for (let v = 0; v < n; v += 1) {
            const cj = cellOf[v];
            const fOut = adj[u * n + v];
            const fIn = adj[v * n + u];
            if (fOut !== 0) counts[cj * 16 + fOut] += 1;
            if (fIn !== 0) counts[cj * 16 + 8 + fIn] += 1;
          }
          const sig = `${nodeFlags[u]}|${adj[u * n + u]}|${counts.join(",")}`;
          const b = sigBuckets.get(sig);
          if (b) b.push(u);
          else sigBuckets.set(sig, [u]);
        }

        if (sigBuckets.size === 1) {
          // If an unsplit equitable cell is a single universal twin class, any ordering produces
          // an identical adjacency matrix, so we split it canonically into singletons in O(|cell|).
          const rep0 = twinRep[cell[0]];
          let allSameTwinClass = true;
          for (let t = 1; t < cell.length; t += 1) {
            if (twinRep[cell[t]] !== rep0) {
              allSameTwinClass = false;
              break;
            }
          }
          if (allSameTwinClass) {
            for (const u of cell) next.push([u]);
            changed = true;
          } else {
            next.push(cell);
          }
        } else {
          changed = true;
          const ordered = [...sigBuckets.entries()]
            .sort(([a], [b]) => lexCmp(a, b))
            .map(([, sub]) => sub);
          next.push(...ordered);
        }
      }
      current = next;
    }
    return current;
  }

  function serializeDiscrete(perm: readonly number[]): string {
    const parts: string[] = [`N=${n}`];
    parts.push(perm.map((u) => nodeFlags[u]).join(","));
    const mat: number[] = new Array(n * n);
    for (let i = 0; i < n; i += 1) {
      const ui = perm[i];
      for (let j = 0; j < n; j += 1) {
        mat[i * n + j] = adj[ui * n + perm[j]];
      }
    }
    parts.push(mat.join(","));
    return parts.join("|");
  }

  type LeafCert = { perm: number[]; serial: string };
  let rootFirstLeaf: LeafCert | null = null;
  let bestLeaf: LeafCert | null = null;
  const automorphisms: Int32Array[] = [];
  const posAtDepth: number[] = [];
  const choiceAtDepth: number[] = [];
  const exploredAtDepth: Set<number>[] = [];
  const levelFirstLeaf: (LeafCert | null)[] = [];

  function computeOrbitsFixingPrefix(depth: number): Int32Array {
    const parent = new Int32Array(n);
    for (let i = 0; i < n; i += 1) parent[i] = i;
    const find = (x: number): number => {
      let cur = x;
      while (parent[cur] !== cur) {
        parent[cur] = parent[parent[cur]];
        cur = parent[cur];
      }
      return cur;
    };
    const unite = (a: number, b: number): void => {
      const ra = find(a);
      const rb = find(b);
      if (ra < rb) parent[rb] = ra;
      else if (rb < ra) parent[ra] = rb;
    };

    for (const gamma of automorphisms) {
      let fixesPrefix = true;
      for (let t = 0; t < depth; t += 1) {
        const p = choiceAtDepth[t];
        if (gamma[p] !== p) {
          fixesPrefix = false;
          break;
        }
      }
      if (!fixesPrefix) continue;
      for (let u = 0; u < n; u += 1) {
        if (gamma[u] !== u) unite(u, gamma[u]);
      }
    }
    for (let i = 0; i < n; i += 1) parent[i] = find(i);
    return parent;
  }

  /**
   * Recursive McKay IR search returning backjump target depth (`-1` for normal return).
   */
  function searchIr(part: number[][], depth: number): number {
    const refined = refineEquitable(part);
    if (refined.length === n) {
      const perm = refined.map((c) => c[0]);
      const serial = serializeDiscrete(perm);

      const candidateRefs: LeafCert[] = [];
      if (rootFirstLeaf) candidateRefs.push(rootFirstLeaf);
      if (bestLeaf && bestLeaf !== rootFirstLeaf) candidateRefs.push(bestLeaf);
      for (let t = 0; t < depth; t += 1) {
        const lf = levelFirstLeaf[t];
        if (lf && !candidateRefs.includes(lf)) candidateRefs.push(lf);
      }

      let backjump = -1;
      for (const ref of candidateRefs) {
        if (ref.serial !== serial) continue;
        const gamma = new Int32Array(n);
        let nonIdentity = false;
        for (let i = 0; i < n; i += 1) {
          gamma[ref.perm[i]] = perm[i];
          if (ref.perm[i] !== perm[i]) nonIdentity = true;
        }
        if (!nonIdentity) continue;
        if (automorphisms.length < 256) {
          automorphisms.push(gamma);
        }
        for (let d = 0; d < depth; d += 1) {
          const pos = posAtDepth[d];
          const refV = ref.perm[pos];
          const curV = perm[pos];
          if (refV !== curV) {
            if (exploredAtDepth[d].has(refV)) {
              if (backjump === -1 || d < backjump) backjump = d;
            }
            break;
          }
        }
      }

      const leaf: LeafCert = { perm, serial };
      if (rootFirstLeaf === null) rootFirstLeaf = leaf;
      for (let t = 0; t < depth; t += 1) {
        if (levelFirstLeaf[t] === null) levelFirstLeaf[t] = leaf;
      }
      if (bestLeaf === null || serial < bestLeaf.serial) {
        bestLeaf = leaf;
      }
      return backjump;
    }

    // Choose first smallest non-singleton target cell (size >= 2)
    let targetIdx = -1;
    let bestLen = Number.POSITIVE_INFINITY;
    for (let i = 0; i < refined.length; i += 1) {
      const len = refined[i].length;
      if (len > 1 && len < bestLen) {
        bestLen = len;
        targetIdx = i;
      }
    }

    let prefixSize = 0;
    for (let i = 0; i < targetIdx; i += 1) prefixSize += refined[i].length;
    posAtDepth[depth] = prefixSize;
    exploredAtDepth[depth] = new Set<number>();
    levelFirstLeaf[depth] = null;

    const cell = refined[targetIdx];
    for (let k = 0; k < cell.length; k += 1) {
      const v = cell[k];
      if (k > 0) {
        // 1. Universal twin pruning
        let twinSeen = false;
        for (const prev of exploredAtDepth[depth]) {
          if (twinRep[prev] === twinRep[v]) {
            twinSeen = true;
            break;
          }
        }
        if (twinSeen) continue;

        // 2. McKay prefix-stabilizer automorphism orbit pruning
        if (automorphisms.length > 0) {
          const orbits = computeOrbitsFixingPrefix(depth);
          let orbitSeen = false;
          for (const prev of exploredAtDepth[depth]) {
            if (orbits[prev] === orbits[v]) {
              orbitSeen = true;
              break;
            }
          }
          if (orbitSeen) continue;
        }
      }

      choiceAtDepth[depth] = v;
      const rest = cell.filter((x) => x !== v);
      const branched = [
        ...refined.slice(0, targetIdx),
        [v],
        rest,
        ...refined.slice(targetIdx + 1),
      ];
      const bj = searchIr(branched, depth + 1);
      exploredAtDepth[depth].add(v);
      if (bj !== -1 && bj < depth) {
        return bj;
      }
    }
    return -1;
  }

  searchIr(initialPartition, 0);
  const finalBest = bestLeaf as LeafCert | null;
  return createHash("sha256")
    .update(finalBest !== null ? finalBest.serial : "")
    .digest("hex");
}

export type S38ComparisonResult = {
  verdict: S38Verdict;
  digest1: string;
  digest2: string;
  /** Under S38, structural isomorphism is NEVER ontological identity unless exact referents & locality match. */
  isIdentity: boolean;
  reason:
    | "EXACT_REFERENTIAL_IDENTITY"
    | "SAME_LOCALITY_ISOMORPHISM"
    | "CROSS_HUB_DOMAIN_ISOMORPHISM"
    | "DIRECTION_OR_POLARITY_CHIRAL_DUAL"
    | "OPEN_0x07_QUARANTINE"
    | "NON_ISOMORPHIC_DISJOINT";
};

function isExactLabeledMatch(g1: CausalPosetGraph, g2: CausalPosetGraph): boolean {
  if (g1.localityMask !== g2.localityMask || g1.hubId !== g2.hubId) return false;
  const m1 = buildMatrixForTransform(g1, "forward");
  const m2 = buildMatrixForTransform(g2, "forward");
  if (m1.n !== m2.n) return false;
  for (let i = 0; i < m1.n; i += 1) {
    if (m1.nodeIds[i] !== m2.nodeIds[i] || m1.nodeFlags[i] !== m2.nodeFlags[i]) {
      return false;
    }
  }
  for (let i = 0; i < m1.adj.length; i += 1) {
    if (m1.adj[i] !== m2.adj[i]) return false;
  }
  return true;
}

/**
 * Classifies two causal operator graphs across the 5-state `S38` verdict lattice:
 * - `S38_OPEN_0x07` (quarantined `0x07 OPEN` bonds/nodes or non-isomorphic unresolved delta)
 * - `S38_IDENTITY` (exact labeled referent, edge, hub, and locality identity)
 * - `S38_INTRA_ISO` (1-WL+IR isomorphic within the same locality/hub, distinct referents)
 * - `S38_CHUB_ISO` (cross-hub / cross-locality functional isomorphism, `isIdentity: false`)
 * - `S38_CHIRAL_MIRROR` (non-isomorphic forward, but isomorphic to edge-reversed or sign-flipped dual)
 */
export function classifyS38Isomorphism(
  g1: CausalPosetGraph,
  g2: CausalPosetGraph,
): S38ComparisonResult {
  const m1 = buildMatrixForTransform(g1, "forward");
  const m2 = buildMatrixForTransform(g2, "forward");
  const digest1 = canonical1WlIrDigest(g1, "forward");
  const digest2 = canonical1WlIrDigest(g2, "forward");

  if (m1.hasOpen || m2.hasOpen) {
    return {
      verdict: "S38_OPEN_0x07",
      digest1,
      digest2,
      isIdentity: false,
      reason: "OPEN_0x07_QUARANTINE",
    };
  }

  if (digest1 === digest2) {
    if (isExactLabeledMatch(g1, g2)) {
      return {
        verdict: "S38_IDENTITY",
        digest1,
        digest2,
        isIdentity: true,
        reason: "EXACT_REFERENTIAL_IDENTITY",
      };
    }
    const sameDomain = g1.localityMask === g2.localityMask && g1.hubId === g2.hubId;
    if (sameDomain) {
      return {
        verdict: "S38_INTRA_ISO",
        digest1,
        digest2,
        isIdentity: false,
        reason: "SAME_LOCALITY_ISOMORPHISM",
      };
    }
    return {
      verdict: "S38_CHUB_ISO",
      digest1,
      digest2,
      isIdentity: false,
      reason: "CROSS_HUB_DOMAIN_ISOMORPHISM",
    };
  }

  const revDigest2 = canonical1WlIrDigest(g2, "reverse");
  const flipDigest2 = canonical1WlIrDigest(g2, "polarity_flip");
  if (digest1 === revDigest2 || digest1 === flipDigest2) {
    return {
      verdict: "S38_CHIRAL_MIRROR",
      digest1,
      digest2,
      isIdentity: false,
      reason: "DIRECTION_OR_POLARITY_CHIRAL_DUAL",
    };
  }

  return {
    verdict: "S38_OPEN_0x07",
    digest1,
    digest2,
    isIdentity: false,
    reason: "NON_ISOMORPHIC_DISJOINT",
  };
}

// ============================================================================
// Split TwinGlass Geometry Coordinators & Ledgers
// ============================================================================

export const TRACKER_AXES = [
  "event-plane",
  "g-definition",
  "energy",
  "path",
  "units",
  "locks",
  "residue",
] as const;

export type TrackerAxis = (typeof TRACKER_AXES)[number];
export type AxisStatus = "OPEN" | "NAMED" | "DEAD_COORDINATE";

export type AxisEntry = {
  axis: TrackerAxis;
  status: AxisStatus;
  value: string;
  evidenceQuote?: string;
};

/**
 * `twinglass-tracker` monotonic gather ledger over the 7 canonical SI axes +
 * `DEAD_COORDINATE` retirement. Staggers `collate-hourglass` until all 7 axes are resolved.
 */
export class TrackerLedger {
  private readonly entries = new Map<TrackerAxis, AxisEntry>();
  private readonly deadCoordinates = new Map<string, string>();

  constructor() {
    for (const axis of TRACKER_AXES) {
      this.entries.set(axis, { axis, status: "OPEN", value: "" });
    }
  }

  nameAxis(axis: TrackerAxis, value: string): AxisEntry {
    const trimmed = value.trim();
    const cur = this.entries.get(axis)!;
    // Empty never overwrites full; DEAD_COORDINATE cannot be silently reopened without evidence
    if (!trimmed) return cur;
    if (cur.status === "DEAD_COORDINATE") {
      throw new Error(`Axis ${axis} is marked DEAD_COORDINATE and cannot be silently reopened`);
    }
    const updated: AxisEntry = { axis, status: "NAMED", value: trimmed };
    this.entries.set(axis, updated);
    return updated;
  }

  markDeadCoordinate(axisOrCoord: TrackerAxis | string, evidenceQuote: string): void {
    const quote = evidenceQuote.trim();
    if (!quote) {
      throw new Error("Marking DEAD_COORDINATE requires a non-empty evidence quote");
    }
    this.deadCoordinates.set(axisOrCoord, quote);
    if ((TRACKER_AXES as readonly string[]).includes(axisOrCoord)) {
      const axis = axisOrCoord as TrackerAxis;
      this.entries.set(axis, {
        axis,
        status: "DEAD_COORDINATE",
        value: "DEAD_COORDINATE",
        evidenceQuote: quote,
      });
    }
  }

  getAxis(axis: TrackerAxis): AxisEntry {
    return this.entries.get(axis)!;
  }

  listDeadCoordinates(): { coordinate: string; evidenceQuote: string }[] {
    return [...this.deadCoordinates.entries()].map(([coordinate, evidenceQuote]) => ({
      coordinate,
      evidenceQuote,
    }));
  }

  unnamedAxes(): TrackerAxis[] {
    return TRACKER_AXES.filter((a) => this.entries.get(a)!.status === "OPEN");
  }

  shouldStagger(): boolean {
    return this.unnamedAxes().length > 0;
  }

  /** Monotonic merge: newer named axis wins, empty never overwrites full, dead coordinates persist. */
  mergeFrom(other: TrackerLedger): { pairGutter: boolean } {
    const myPlane = this.getAxis("event-plane");
    const otherPlane = other.getAxis("event-plane");
    const pairGutter =
      myPlane.status === "NAMED" &&
      otherPlane.status === "NAMED" &&
      myPlane.value !== otherPlane.value;

    for (const { coordinate, evidenceQuote } of other.listDeadCoordinates()) {
      this.markDeadCoordinate(coordinate, evidenceQuote);
    }
    for (const axis of TRACKER_AXES) {
      const incoming = other.getAxis(axis);
      const cur = this.getAxis(axis);
      if (cur.status === "DEAD_COORDINATE" || incoming.status === "DEAD_COORDINATE") continue;
      if (incoming.status === "NAMED" && incoming.value) {
        this.entries.set(axis, { ...incoming });
      }
    }
    return { pairGutter };
  }
}

export type PreComparisonGateProof = {
  tetrahedralSelfCritiquePassed: boolean;
  semanticIntegrityClear: boolean;
  dataIntegrityClear: boolean;
};

function assertPreComparisonClear(label: string, proof: PreComparisonGateProof): void {
  if (!proof.tetrahedralSelfCritiquePassed) {
    throw new Error(`${label} blocked: mandatory T1-T4 tetrahedral self-critique not passed`);
  }
  if (!proof.semanticIntegrityClear || !proof.dataIntegrityClear) {
    throw new Error(
      `${label} blocked: outside SI ^ LCD integrity clearance incomplete (SI=${proof.semanticIntegrityClear}, LCD=${proof.dataIntegrityClear})`,
    );
  }
}

function assertNotAntithesis(routeDescription: string): void {
  if (/\b(antithesis|assigned opposite|opposite camp|disprove partner)\b/i.test(routeDescription)) {
    throw new Error("Assigned antithesis / opposite camp is forbidden in TwinGlass research routes");
  }
}

/**
 * `twinglass-twin` coordinator enforcing strict `Lattice XOR Twin` mutual exclusion
 * on known `Reason vs Disconfirm` splits and handing contraction strictly to `collate-hourglass`.
 */
export class TwinCoordinator {
  readonly charge: string;
  private reasonPad: string[] = [];
  private disconfirmPad: string[] = [];
  private handedToCollate = false;

  constructor(opts: {
    charge: string;
    latticeActive: boolean;
    earnedExclusiveSplitQuote: string;
  }) {
    if (opts.latticeActive) {
      throw new Error("Lattice XOR Twin violation: cannot load twinglass-twin when twinglass-lattice is active");
    }
    if (!opts.earnedExclusiveSplitQuote.trim()) {
      throw new Error("TwinCoordinator requires an already-known Reason vs Disconfirm split quote");
    }
    this.charge = opts.charge;
  }

  appendIsolated(track: "reason" | "disconfirm", line: string, opts?: { readOtherTrack?: boolean }): void {
    if (opts?.readOtherTrack) {
      throw new Error("Twin isolation violation: sequential cross-track read before battle is contamination");
    }
    if (!line.trim()) throw new Error("Cannot append empty line");
    if (track === "reason") this.reasonPad.push(line);
    else this.disconfirmPad.push(line);
  }

  prepareCollateHandoff(
    reasonProof: PreComparisonGateProof,
    disconfirmProof: PreComparisonGateProof,
  ): { handoffTarget: "collate-hourglass"; reasonLines: string[]; disconfirmLines: string[] } {
    if (this.reasonPad.length === 0 || this.disconfirmPad.length === 0) {
      throw new Error("Both Reason and Disconfirm tracks must finish before handoff");
    }
    assertPreComparisonClear("Twin Reason track", reasonProof);
    assertPreComparisonClear("Twin Disconfirm track", disconfirmProof);
    this.handedToCollate = true;
    return {
      handoffTarget: "collate-hourglass",
      reasonLines: [...this.reasonPad],
      disconfirmLines: [...this.disconfirmPad],
    };
  }

  isHandedOff(): boolean {
    return this.handedToCollate;
  }
}

export type ComparisonResolution = "SYNTHESIS" | "DEBATE" | "REPLACEMENT" | "UNRESOLVED";

/**
 * `DiamondCoordinator`: repeatable two-agent split-and-return research action space
 * (distinct from the 6-vertex single-leg Octahedron and the 4-vertex T1-T4 Tetrahedron).
 */
export class DiamondCoordinator {
  readonly charge: string;
  private roundsCompleted = 0;
  private activeRound: {
    routeA: string;
    routeB: string;
    evidenceA: string[];
    evidenceB: string[];
  } | null = null;

  constructor(charge: string) {
    this.charge = charge;
  }

  startActionRound(routeA: string, routeB: string): number {
    if (this.activeRound !== null) {
      throw new Error("Current two-agent Diamond action round must converge before starting the next");
    }
    if (!routeA.trim() || !routeB.trim()) {
      throw new Error("Diamond action requires two non-empty divergent evidence routes");
    }
    assertNotAntithesis(routeA);
    assertNotAntithesis(routeB);
    if (routeA.trim().toLowerCase() === routeB.trim().toLowerCase()) {
      throw new Error("Diamond action routes must be distinct");
    }
    this.activeRound = { routeA, routeB, evidenceA: [], evidenceB: [] };
    return this.roundsCompleted + 1;
  }

  recordEvidence(agent: "A" | "B", item: string): void {
    if (!this.activeRound) throw new Error("No active Diamond round");
    if (!item.trim()) throw new Error("Evidence item cannot be empty");
    if (agent === "A") this.activeRound.evidenceA.push(item);
    else this.activeRound.evidenceB.push(item);
  }

  convergeRound(opts: {
    proofA: PreComparisonGateProof;
    proofB: PreComparisonGateProof;
    resolution: ComparisonResolution;
  }): { roundNumber: number; resolution: ComparisonResolution; handoffTarget: "collate-hourglass" } {
    if (!this.activeRound) throw new Error("No active Diamond round to converge");
    if (this.activeRound.evidenceA.length === 0 || this.activeRound.evidenceB.length === 0) {
      throw new Error("Both Diamond agents must gather evidence before convergence");
    }
    assertPreComparisonClear("Diamond Agent A", opts.proofA);
    assertPreComparisonClear("Diamond Agent B", opts.proofB);
    this.roundsCompleted += 1;
    this.activeRound = null;
    return {
      roundNumber: this.roundsCompleted,
      resolution: opts.resolution,
      handoffTarget: "collate-hourglass",
    };
  }

  completedRoundCount(): number {
    return this.roundsCompleted;
  }
}

/**
 * `HourglassCoordinator`: two persistent research directions undergoing repeated
 * divergence -> constriction (`D_{k+1} o_Sigma D_k` cobordism) cycles.
 */
export class HourglassCoordinator {
  readonly directionA: string;
  readonly directionB: string;
  private cycle = 0;
  private closed = false;
  private padA: string[] = [];
  private padB: string[] = [];
  private readonly history: {
    cycle: number;
    resolution: ComparisonResolution;
    cobordismValid: boolean;
  }[] = [];

  constructor(directionA: string, directionB: string) {
    assertNotAntithesis(directionA);
    assertNotAntithesis(directionB);
    if (!directionA.trim() || !directionB.trim()) {
      throw new Error("Hourglass requires two non-empty persistent directions");
    }
    this.directionA = directionA;
    this.directionB = directionB;
  }

  gather(side: "A" | "B", observation: string): void {
    if (this.closed) throw new Error("Hourglass cycle is already closed");
    if (!observation.trim()) throw new Error("Observation cannot be empty");
    if (side === "A") this.padA.push(observation);
    else this.padB.push(observation);
  }

  constrict(opts: {
    proofA: PreComparisonGateProof;
    proofB: PreComparisonGateProof;
    resolution: ComparisonResolution;
    closeCycle?: boolean;
    cobordismCheck?: CobordismVerificationResult;
  }): { cycle: number; resolution: ComparisonResolution; closed: boolean } {
    if (this.closed) throw new Error("Hourglass is already closed");
    if (this.padA.length === 0 || this.padB.length === 0) {
      throw new Error("Both Hourglass tracks must gather new evidence before constriction");
    }
    assertPreComparisonClear("Hourglass Track A", opts.proofA);
    assertPreComparisonClear("Hourglass Track B", opts.proofB);
    if (opts.cobordismCheck && !opts.cobordismCheck.valid) {
      throw new Error("Hourglass constriction rejected: chained cobordism failed validation");
    }
    this.cycle += 1;
    this.padA = [];
    this.padB = [];
    if (opts.closeCycle || opts.resolution === "REPLACEMENT") {
      this.closed = true;
    }
    this.history.push({
      cycle: this.cycle,
      resolution: opts.resolution,
      cobordismValid: opts.cobordismCheck?.valid ?? true,
    });
    return { cycle: this.cycle, resolution: opts.resolution, closed: this.closed };
  }

  constrictionCount(): number {
    return this.cycle;
  }
}

export type SpectralWalkerNode = {
  id: string;
  parentId: string | null;
  functionSet: string;
  pad: string[];
};

/**
 * `SpectralCoordinator`: emergent recursive single-origin spawning under `SENS_CAP = 10`,
 * requiring `improperEvidence && otherTrackEvidence`, with outside auditor-discovered pairing.
 */
export class SpectralCoordinator {
  static readonly SENS_CAP = 10;
  private readonly walkers = new Map<string, SpectralWalkerNode>();
  private spawnedCount = 0;

  constructor(rootFunctionSet: string, twinActive = false) {
    if (twinActive) {
      throw new Error("Lattice XOR Twin violation: cannot run SpectralCoordinator with twinglass-twin");
    }
    const fs = rootFunctionSet.trim();
    if (!fs) throw new Error("Root functionSet cannot be empty");
    this.walkers.set("walker-1", {
      id: "walker-1",
      parentId: null,
      functionSet: fs,
      pad: [],
    });
  }

  append(walkerId: string, line: string): void {
    const w = this.walkers.get(walkerId);
    if (!w) throw new Error(`Unknown walker: ${walkerId}`);
    if (!line.trim()) throw new Error("Empty pad line");
    w.pad.push(line);
  }

  spawnOnCausticOverlap(opts: {
    parentId: string;
    functionSet: string;
    improperEvidence: string;
    otherTrackEvidence: string;
  }): SpectralWalkerNode {
    if (!this.walkers.has(opts.parentId)) {
      throw new Error(`Unknown parent walker: ${opts.parentId}`);
    }
    if (!opts.improperEvidence.trim()) {
      throw new Error("spawn refuses: improper-track evidence required");
    }
    if (!opts.otherTrackEvidence.trim()) {
      throw new Error("spawn refuses: other-track evidence required");
    }
    assertNotAntithesis(opts.otherTrackEvidence);
    const norm = opts.functionSet.trim().toLowerCase();
    if (!norm) throw new Error("spawn refuses: empty functionSet");
    for (const w of this.walkers.values()) {
      if (w.functionSet.trim().toLowerCase() === norm) {
        throw new Error("spawn refuses: other-track is a synonym of a live lane");
      }
    }
    if (this.spawnedCount >= SpectralCoordinator.SENS_CAP) {
      throw new Error("SENS cap: STOP_OVER_CAP");
    }
    this.spawnedCount += 1;
    const id = `walker-${this.walkers.size + 1}`;
    const child: SpectralWalkerNode = {
      id,
      parentId: opts.parentId,
      functionSet: opts.functionSet.trim(),
      pad: [],
    };
    this.walkers.set(id, child);
    return child;
  }

  pairByOutsideAuditor(opts: {
    walkerA: string;
    walkerB: string;
    proofA: PreComparisonGateProof;
    proofB: PreComparisonGateProof;
  }): { paired: [string, string]; handoffTarget: "collate-hourglass" } {
    if (opts.walkerA === opts.walkerB) {
      throw new Error("Cannot pair a walker with itself");
    }
    const a = this.walkers.get(opts.walkerA);
    const b = this.walkers.get(opts.walkerB);
    if (!a || !b) throw new Error("Unknown walker in auditor pairing");
    assertPreComparisonClear(`Spectral ${opts.walkerA}`, opts.proofA);
    assertPreComparisonClear(`Spectral ${opts.walkerB}`, opts.proofB);
    return { paired: [opts.walkerA, opts.walkerB], handoffTarget: "collate-hourglass" };
  }

  sensCount(): number {
    return this.spawnedCount;
  }
}

export const RING_SEATS = [
  "Energy",
  "Labor",
  "Exergy",
  "Path",
  "Mythos",
  "Shape",
  "Tau",
  "Cd",
] as const;

export type RingSeat = (typeof RING_SEATS)[number];

export type RingSleepPacket = {
  seat: RingSeat;
  whyNeighbor: string;
  otherTrackEvidence: RingSeat | "none";
  thesisExpression: string;
  layerIndex: number;
  digest: string;
};

/**
 * `CircularRingReferee`: schedules `LIVE_NAME` across the 8 canonical seats around `V`
 * (`Energy`, `Labor`, `Exergy`, `Path`, `Mythos`, `Shape`, `Tau`, `Cd`), enforcing:
 * - Default live width = 1 (sleeping packets on disk do not count as live walkers).
 * - Refuses calendar wakes, page-count wakes, transcript forks, and non-seat remainder names.
 * - Wakes a seat ONLY when a sleeping neighbor quotes it AND that quoting neighbor's
 *   packet digest has changed since the last wake of the target seat.
 */
export class CircularRingReferee {
  private liveSeat: RingSeat | null = null;
  private readonly sleepingPackets = new Map<RingSeat, RingSleepPacket>();
  private readonly consumedQuoteDigests = new Map<string, string>();
  readonly maxLiveWidth: number;

  constructor(opts?: { initialSeat?: RingSeat; maxLiveWidth?: number }) {
    this.maxLiveWidth = opts?.maxLiveWidth ?? 1;
    if (opts?.initialSeat) {
      this.assertValidSeat(opts.initialSeat);
      this.liveSeat = opts.initialSeat;
    }
  }

  private assertValidSeat(seat: string): asserts seat is RingSeat {
    if (!(RING_SEATS as readonly string[]).includes(seat)) {
      throw new Error(
        `Invalid ring seat "${seat}": remainder/overhead/drive_as_energy cannot occupy a ring seat`,
      );
    }
  }

  currentLiveSeat(): RingSeat | null {
    return this.liveSeat;
  }

  sleepLiveSeat(opts: {
    whyNeighbor: string;
    otherTrackEvidence: string;
    thesisExpression: string;
    layerIndex: number;
  }): RingSleepPacket {
    if (this.liveSeat === null) {
      throw new Error("No live seat to put to sleep");
    }
    if (!opts.whyNeighbor.trim()) {
      throw new Error("Sleep packet requires why_neighbor");
    }
    if (opts.otherTrackEvidence !== "none") {
      this.assertValidSeat(opts.otherTrackEvidence);
    }
    const seat = this.liveSeat;
    const digest = createHash("sha256")
      .update(
        JSON.stringify({
          seat,
          whyNeighbor: opts.whyNeighbor.trim(),
          otherTrackEvidence: opts.otherTrackEvidence,
          thesisExpression: opts.thesisExpression.trim(),
          layerIndex: opts.layerIndex,
        }),
      )
      .digest("hex");

    const packet: RingSleepPacket = {
      seat,
      whyNeighbor: opts.whyNeighbor.trim(),
      otherTrackEvidence: opts.otherTrackEvidence as RingSeat | "none",
      thesisExpression: opts.thesisExpression.trim(),
      layerIndex: opts.layerIndex,
      digest,
    };
    this.sleepingPackets.set(seat, packet);
    this.liveSeat = null;
    return packet;
  }

  authorizeWake(
    targetSeat: string,
    opts?: {
      trigger?: "neighbor_quote" | "calendar" | "enough_pages" | "fill_ten";
      inheritTranscriptHistory?: boolean;
      unitsComparable?: boolean;
    },
  ): {
    authorized: boolean;
    reason: string;
    quotingNeighbor?: RingSeat;
    contextSource?: "new";
  } {
    this.assertValidSeat(targetSeat);

    if (opts?.trigger && opts.trigger !== "neighbor_quote") {
      return {
        authorized: false,
        reason: `Wake refused: ${opts.trigger} trigger is forbidden on the circular ring`,
      };
    }
    if (opts?.inheritTranscriptHistory) {
      return {
        authorized: false,
        reason: "Wake refused: transcript fork / inherited history is forbidden (must use empty history)",
      };
    }
    if (opts?.unitsComparable === false) {
      return {
        authorized: false,
        reason: "Wake refused: referee blocked incomparable units/axes",
      };
    }
    if (this.liveSeat !== null && this.maxLiveWidth <= 1) {
      return {
        authorized: false,
        reason: `Wake refused: live width cap (${this.maxLiveWidth}) occupied by ${this.liveSeat}`,
      };
    }

    // Find a sleeping neighbor packet quoting targetSeat whose digest has not yet woken targetSeat
    for (const [neighborSeat, pkt] of this.sleepingPackets.entries()) {
      if (neighborSeat === targetSeat) continue;
      if (pkt.otherTrackEvidence !== targetSeat) continue;
      const edgeKey = `${neighborSeat}->${targetSeat}`;
      if (this.consumedQuoteDigests.get(edgeKey) === pkt.digest) {
        continue;
      }
      this.consumedQuoteDigests.set(edgeKey, pkt.digest);
      this.liveSeat = targetSeat;
      return {
        authorized: true,
        reason: `Woke ${targetSeat} on fresh quote digest from ${neighborSeat}`,
        quotingNeighbor: neighborSeat,
        contextSource: "new",
      };
    }

    return {
      authorized: false,
      reason: `Wake refused: no sleeping neighbor has an unconsumed changed packet digest quoting ${targetSeat}`,
    };
  }
}
