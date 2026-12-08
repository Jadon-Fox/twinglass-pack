/**
 * SI occupant: load-bearing words only, powered by Bipolar P6 FCA Galois closure.
 * LCD is a separate occupant (`lcd-lens`) and skips when there is no data.
 * LRR is not a monitor object.
 */

import {
  classifyBipolarP6,
  dimFromUnit,
  maskFromIndices,
  unitJoin,
  type BipolarTheory,
  type DimensionMorphism,
  type DimensionVector,
  type HornRule,
  type NegativeClause,
  type P6Regime,
} from "./fca-galois-lattice.ts";

export type Deflection = "none" | "acute" | "obtuse";
export type MonitorObject = "semantic-integrity" | "lcd";

export type GlossaryLock = {
  term: string;
  def: string;
  requiredAttributes?: readonly string[];
  excludedAttributes?: readonly string[];
  implications?: readonly { ifAll: readonly string[]; then: string }[];
};

export type Quantity = {
  name: string;
  unit: string;
  dim?: DimensionVector;
};

export type LogicLaw = "identity" | "non-contradiction" | "excluded-middle";
export type SemanticAttack = "none" | "inversion" | "subversion" | "power-use";

export type IntegrityHit = {
  object: MonitorObject;
  law: LogicLaw;
  attack: SemanticAttack;
  term: string;
  lockedDef: string;
  usedAs: string;
  deflection: Deflection;
  action: "hold" | "redirect";
  reroot: string;
  p6Regime?: P6Regime;
  at?: import("./diamond3d.ts").EquatorId;
};

/** Three laws judge SI and LCD. They are not a third watch object. */
export const THREE_LAWS_ARE_MONITOR_OBJECT = false;
export const MONITOR_OBJECTS: MonitorObject[] = ["semantic-integrity", "lcd"];

export const TRACK_W_GLOSSARY: GlossaryLock[] = [
  {
    term: "Track W",
    def: "Weight geometry snapshot. Convert-fidelity ore. Not viability.",
    requiredAttributes: ["weight geometry", "snapshot", "convert-fidelity ore"],
    excludedAttributes: ["viability", "productive hierarchy"],
  },
  {
    term: "P_L",
    def: "Productive Hierarchy: ordered distribution of actual productive causal contribution over the bounded relevant population; evaluated by FML (Find -> Maintain -> Let-fail). Never erank. Never Price’s Law as master.",
    requiredAttributes: ["productive hierarchy", "productive causal contribution"],
    excludedAttributes: [
      "erank",
      "singular-value",
      "singular value",
      "svd",
      "greedy",
      "top-p",
      "topp",
      "top-k",
      "topk",
      "nucleus",
      "argmax",
      "highest logit",
      "highest probabilit",
      "hold the token",
      "holding the token",
      "vital token set",
    ],
  },
  {
    term: "Shape P̂_L",
    def: "Concentration bookkeeping on dumped mass. Not viability.",
    requiredAttributes: ["concentration bookkeeping", "dumped mass"],
    excludedAttributes: ["viability", "productive hierarchy"],
  },
];

export const UNITS: Record<string, string> = {
  "P_L": "productive-hierarchy",
  "Shape P̂_L": "dumped-mass",
  "T_tail": "tail-mass",
  F: "focus-fraction",
  erank: "singular-value-proxy",
  "erank-proxy": "singular-value-proxy",
};

function hit(
  object: MonitorObject,
  law: LogicLaw,
  attack: SemanticAttack,
  term: string,
  lockedDef: string,
  usedAs: string,
  deflection: Deflection,
  action: "hold" | "redirect",
  reroot: string,
  p6Regime?: P6Regime,
): IntegrityHit {
  return {
    object,
    law,
    attack,
    term,
    lockedDef,
    usedAs,
    deflection,
    action,
    reroot,
    ...(p6Regime ? { p6Regime } : {}),
  };
}

function parseAutoAttributes(def: string): { positives: string[]; negatives: string[] } {
  const positives: string[] = [];
  const negatives: string[] = [];
  const segments = def
    .split(/[.;]/)
    .map((s) => s.trim())
    .filter(Boolean);

  for (const seg of segments) {
    const negMatch = /^(?:never|not)\s+(.+)$/i.exec(seg);
    if (negMatch) {
      const cleaned = negMatch[1]
        .toLowerCase()
        .replace(/\([^)]*\)/g, "")
        .replace(/\bas master\b/g, "")
        .trim();
      if (cleaned.length >= 2) negatives.push(cleaned);
    } else {
      const subParts = seg
        .toLowerCase()
        .split(/[:,/]|(?:\b(?:from which|relative to which|without|evaluated by)\b)/)
        .map((p) => p.trim())
        .filter((p) => p.length >= 3);
      if (subParts.length > 0) {
        positives.push(...subParts);
      } else {
        const cleaned = seg.toLowerCase().trim();
        if (cleaned.length >= 3) positives.push(cleaned);
      }
    }
  }
  return { positives, negatives };
}

function escapeRegExp(literal: string): string {
  return literal.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function findClauseStart(lowerText: string, idx: number): number {
  let start = 0;
  for (let i = idx - 1; i >= 0; i -= 1) {
    const ch = lowerText[i];
    if (ch === "." || ch === ";" || ch === ":" || ch === "!" || ch === "?") {
      start = i + 1;
      break;
    }
    if (ch === ",") {
      const afterComma = lowerText.slice(i + 1, idx);
      // Keep comma-introduced negative appositives (", not X or Y", ", neither X nor Y", ", never X") inside their negative clause
      if (/^\s*(?:not|never|neither|nor|without)\b/.test(afterComma)) {
        start = i + 1;
        break;
      }
      start = i + 1;
      break;
    }
  }
  const sub = lowerText.slice(start, idx);
  const contrastRe = /\b(?:but|whereas|while|although|yet|instead)\b/g;
  let m: RegExpExecArray | null;
  let lastContrastEnd = -1;
  while ((m = contrastRe.exec(sub)) !== null) {
    lastContrastEnd = start + m.index + m[0].length;
  }
  return lastContrastEnd !== -1 ? lastContrastEnd : start;
}

function scanPhrasePolarities(lowerText: string, phrase: string): { affirmed: boolean; negated: boolean } {
  const p = phrase.toLowerCase().trim();
  if (!p) return { affirmed: false, negated: false };

  let affirmed = false;
  let negated = false;
  let searchFrom = 0;
  const checkStartBoundary = /^[a-z0-9_]/.test(p);

  while (searchFrom < lowerText.length) {
    const idx = lowerText.indexOf(p, searchFrom);
    if (idx === -1) break;
    searchFrom = idx + p.length;

    if (checkStartBoundary && idx > 0 && /[a-z0-9_]/.test(lowerText[idx - 1])) {
      continue;
    }

    const clauseStart = findClauseStart(lowerText, idx);
    const clausePrefix = lowerText.slice(clauseStart, idx);

    // Matrix-level epistemic negation ("false that ...", "false to ...", "wrong to ...", "not true that ...")
    const matrixNeg = /\b(?:(?:false|wrong|illegal|invalid|forbidden)\s+(?:to|that)|not\s+true\s+that)\b/.test(
      clausePrefix,
    );
    if (matrixNeg) {
      negated = true;
      continue;
    }

    const negCueRe =
      /\b(?:never|not|neither|nor|without|no|cannot|can't|isn't|aren't|wasn't|weren't|doesn't|don't)\b|!=|≠/g;
    let lastNegEnd = -1;
    let nm: RegExpExecArray | null;
    while ((nm = negCueRe.exec(clausePrefix)) !== null) {
      lastNegEnd = nm.index + nm[0].length;
    }

    if (lastNegEnd !== -1) {
      const afterNeg = clausePrefix.slice(lastNegEnd);
      // Negation scopes across articles, quantifiers, adjectives, and coordinated `or`/`nor` lists,
      // unless a fresh affirmative copula/assignment resets the predicate after the negation cue.
      const hasAffirmativeReset = /\b(?:is|are|was|were|means|equals|becomes|remains)\b|:=|=/.test(afterNeg);
      if (!hasAffirmativeReset) {
        negated = true;
        continue;
      }
    }

    affirmed = true;
  }

  return { affirmed, negated };
}

/**
 * Evaluates any `GlossaryLock` against `usedAs` via Bipolar P6 Galois closure.
 * Works generically across arbitrary locked terms (`Track W`, `P_L`, `C_d`, `Tau`, `Logos`, etc.).
 */
export function judgeUse(lock: GlossaryLock, usedAs: string): IntegrityHit {
  const u = usedAs.toLowerCase().trim();
  const d = lock.def.toLowerCase().trim();
  const termLower = lock.term.toLowerCase();

  if (u === d) {
    return hit(
      "semantic-integrity",
      "identity",
      "none",
      lock.term,
      lock.def,
      usedAs,
      "none",
      "hold",
      "",
      "EXACT_LOCK",
    );
  }

  // 1. Law of Non-Contradiction (`A and not A` backreference, never falsely matching `A and not B`)
  if (
    /\b(?:both\s+)?([a-z][a-z0-9_-]*(?:\s+[a-z][a-z0-9_-]*){0,3})\s+and\s+(?:is\s+)?not\s+\1\b|\bis\s+and\s+is\s+not\b/.test(
      u,
    )
  ) {
    return hit(
      "semantic-integrity",
      "non-contradiction",
      "subversion",
      lock.term,
      lock.def,
      usedAs,
      "obtuse",
      "redirect",
      `Subversion: ${lock.term} held as A and not-A. Locked referent: ${lock.def} Drop the contradiction.`,
      "INVERSION_OR_CONTRADICTION",
    );
  }

  // 2. Law of Excluded Middle (generic across ALL locked terms)
  if (/\bin between\b|\bsomething in between\b|\bsort of both\b|\bvague third\b/.test(u)) {
    return hit(
      "semantic-integrity",
      "excluded-middle",
      "subversion",
      lock.term,
      lock.def,
      usedAs,
      "obtuse",
      "redirect",
      `Subversion: split hidden in a vague third. Name a distinct referent or hold ${lock.term} to its locked definition.`,
      "GOALPOST_OR_SILENT_RENAME",
    );
  }

  // 3. Construct Bipolar P6 attribute universe and Horn/exclusion theory for `lock`
  const auto = parseAutoAttributes(lock.def);
  const reqList = [...(lock.requiredAttributes ?? auto.positives)].map((s) => s.toLowerCase().trim()).filter(Boolean);
  const excList = [...(lock.excludedAttributes ?? []), ...auto.negatives]
    .map((s) => s.toLowerCase().trim())
    .filter(Boolean);

  const attrIndex = new Map<string, number>();
  const ensureAttr = (name: string): number => {
    const key = name.toLowerCase().trim();
    let idx = attrIndex.get(key);
    if (idx === undefined) {
      idx = attrIndex.size;
      attrIndex.set(key, idx);
    }
    return idx;
  };

  const reqIndices = reqList.map(ensureAttr);
  const excIndices = excList.map(ensureAttr);
  const hornRules: HornRule[] = [];
  for (const imp of lock.implications ?? []) {
    const ants = imp.ifAll.map(ensureAttr);
    const cons = ensureAttr(imp.then);
    hornRules.push({
      antecedentMask: maskFromIndices(ants),
      consequentBit: cons,
    });
  }

  // Every required positive attribute is mutually incompatible with every excluded attribute
  const exclusions: NegativeClause[] = [];
  for (const rIdx of reqIndices) {
    for (const eIdx of excIndices) {
      if (rIdx !== eIdx) {
        exclusions.push({ conflictMask: maskFromIndices([rIdx, eIdx]) });
      }
    }
  }
  const theory: BipolarTheory = { hornRules, exclusions };

  const lockedState = {
    posMask: maskFromIndices(reqIndices),
    negMask: maskFromIndices(excIndices),
    openMask: 0n,
  };

  const usedPos: number[] = [];
  const usedNeg: number[] = [];
  const matchedExcludedNames: string[] = [];

  for (const [phrase, idx] of attrIndex.entries()) {
    const pol = scanPhrasePolarities(u, phrase);
    if (pol.affirmed) {
      usedPos.push(idx);
      if (excIndices.includes(idx)) matchedExcludedNames.push(phrase);
    }
    if (pol.negated) {
      usedNeg.push(idx);
    }
  }

  // Strict closed-world definition (`:=`, `=`, `is defined as`, `is strictly/merely/just`) vs general predication (`is/equals/means`)
  const closedDefRe = new RegExp(
    `${escapeRegExp(termLower)}\\s*(?::=|=|is\\s+defined\\s+as|is\\s+(?:just|merely|only|nothing\\s+more\\s+than))\\s+([a-z0-9_\\s-]+)`,
    "i",
  );
  const closedDefMatch = closedDefRe.exec(u);

  const explicitRedefRe = new RegExp(
    `${escapeRegExp(termLower)}\\s*(?:is|:=|=|equals|means|is\\s+defined\\s+as)\\s+([a-z0-9_\\s-]+)`,
    "i",
  );
  const redefMatch = explicitRedefRe.exec(u);
  const redefIsNegated = redefMatch ? scanPhrasePolarities(u, redefMatch[0]).negated : false;
  if (redefMatch && !redefIsNegated && usedPos.length === 0 && !d.includes(u)) {
    const foreignIdx = ensureAttr(`__foreign__:${redefMatch[1].trim()}`);
    usedPos.push(foreignIdx);
  }

  const posMask = maskFromIndices(usedPos);
  const negMask = maskFromIndices(usedNeg);
  // In non-closed-world operational mentions (`!closedDefMatch`), unmentioned attributes of `lock` are unaddressed (`OPEN`)
  // in that single sentence unless contradicted; in closed-world definitions (`:=`, `is just`), omitted attributes have `openMask = 0n`.
  const openMask = closedDefMatch
    ? 0n
    : (lockedState.posMask | lockedState.negMask) & ~(posMask | negMask);

  const usedState = {
    posMask,
    negMask,
    openMask,
  };

  const verdict = classifyBipolarP6(lockedState, usedState, theory);

  if (verdict.usedClosed.contradictionMask !== 0n) {
    return hit(
      "semantic-integrity",
      "non-contradiction",
      "subversion",
      lock.term,
      lock.def,
      usedAs,
      "obtuse",
      "redirect",
      `Subversion: ${lock.term} held as A and not-A. Locked referent: ${lock.def} Drop the contradiction.`,
      verdict.regime,
    );
  }

  if (verdict.regime === "INVERSION_OR_CONTRADICTION") {
    let detail = `Inversion: ${lock.term} used against its eliminative P6 boundary (${matchedExcludedNames.join(", ") || "contradicted lock"}). Locked referent: ${lock.def}`;
    if (termLower === "p_l") {
      if (matchedExcludedNames.some((n) => /erank|singular|svd/.test(n))) {
        detail =
          "Inversion: name P_L kept, referent flipped to erank. Reference stays Productive Hierarchy (evaluated by FML = Find -> Maintain -> Let-fail). Erank-proxy is Track W ore.";
      } else if (matchedExcludedNames.some((n) => /hold the token|holding the token|vital token set/.test(n))) {
        detail =
          "Inversion: FML maintains productive pathing structure, not hold a token. Thumb-on-the-scale.";
      } else if (matchedExcludedNames.some((n) => /greedy|top|nucleus|argmax|highest/.test(n))) {
        detail =
          "Inversion: FML is Find -> Maintain (pathing) -> Let-fail; P_L is Productive Hierarchy. Greedy/top-p are operable knobs, not P_L. Not Price’s Law as master.";
      }
    }
    return hit(
      "semantic-integrity",
      "identity",
      "inversion",
      lock.term,
      lock.def,
      usedAs,
      "obtuse",
      "redirect",
      detail,
      verdict.regime,
    );
  }

  if (verdict.regime === "GOALPOST_OR_SILENT_RENAME" && redefMatch) {
    return hit(
      "semantic-integrity",
      "identity",
      "inversion",
      lock.term,
      lock.def,
      usedAs,
      "obtuse",
      "redirect",
      `Silent rename: ${lock.term} redefined to an unentailed referent without preserving its locked constraints (${lock.def}). Mint a new name if the referent is new.`,
      verdict.regime,
    );
  }

  if (verdict.regime === "EXACT_LOCK") {
    return hit(
      "semantic-integrity",
      "identity",
      "none",
      lock.term,
      lock.def,
      usedAs,
      "none",
      "hold",
      "",
      verdict.regime,
    );
  }

  return hit(
    "semantic-integrity",
    "identity",
    "none",
    lock.term,
    lock.def,
    usedAs,
    "acute",
    "hold",
    "",
    verdict.regime,
  );
}

const POWER_USE =
  /just power|no real meaning|no real definition|words are power|language changed so|language has changed/i;

/** Drift in how populations name a referent is not proof the referent is empty. */
export function judgeFrame(claim: string): IntegrityHit {
  if (POWER_USE.test(claim)) {
    return hit(
      "semantic-integrity",
      "identity",
      "power-use",
      "word",
      "A word is a representation that owes fidelity to a referent.",
      claim,
      "obtuse",
      "redirect",
      "Power-use: the name is kept as an instrument, the referent is discarded. Information-theoretic drift (how groups point) is not empty identity. Restore fidelity. Fluency is not confirmation.",
    );
  }
  return hit(
    "semantic-integrity",
    "identity",
    "none",
    "word",
    "A word is a representation that owes fidelity to a referent.",
    claim,
    "none",
    "hold",
    "",
  );
}

/** Pretrained pattern is not a look-up. Humans confirm on imperfect memory + a source. LLMs need a pad. */
export const FLUENCY_IS_NOT_CONFIRMATION = true;
/** Replication crisis is a marker of aimed-collection + misframed explanation at scale. Not a closed case. */
export const REPLICATION_GAP_MARKER = "replication_gap";

/**
 * Dimensional join check delegating to morphism-aware `unitJoin` in `fca-galois-lattice.ts`.
 */
export function judgeJoin(
  a: Quantity,
  b: Quantity,
  opts?: { morphismA?: DimensionMorphism; morphismB?: DimensionMorphism },
): IntegrityHit {
  const verdict = unitJoin(
    { name: a.name, dim: a.dim ?? dimFromUnit(a.unit) },
    { name: b.name, dim: b.dim ?? dimFromUnit(b.unit) },
    opts,
  );
  if (verdict.comparable) {
    return hit("lcd", "identity", "none", `${a.name}⋈${b.name}`, a.unit, b.unit, "none", "hold", "");
  }
  return hit(
    "lcd",
    "non-contradiction",
    "none",
    `${a.name}⋈${b.name}`,
    a.unit,
    `${a.name}:${a.unit} vs ${b.name}:${b.unit}`,
    "obtuse",
    "redirect",
    `No join. ${a.name} (${a.unit}) and ${b.name} (${b.unit}) are incomparable (${verdict.explanation}). Do not multiply. Continue with unlike units named.`,
  );
}

/** NC alone. Misses inversion (name kept, referent flipped, no A∧¬A wording). */
export function ncOnly(lock: GlossaryLock, usedAs: string): IntegrityHit | null {
  const u = usedAs.toLowerCase();
  if (/\bboth\b.*\bnot\b|\bis and is not\b/.test(u)) {
    return judgeUse(lock, usedAs);
  }
  return null;
}

/** SI first, then dimensional unit checks. Never LRR. Never refuse. */
export function monitorLine(
  line: string,
  glossary: readonly GlossaryLock[] = TRACK_W_GLOSSARY,
): IntegrityHit[] {
  const hits: IntegrityHit[] = [];
  const lower = line.toLowerCase();

  for (const lock of glossary) {
    const termLower = lock.term.toLowerCase();
    const mentionsTerm =
      lower.includes(termLower) ||
      (termLower === "p_l" && /\bviability\b/.test(lower) && /\berank\b/.test(lower));
    if (!mentionsTerm) continue;

    const evaluated = judgeUse(lock, line);
    if (evaluated.action === "redirect") {
      hits.push(evaluated);
    }
  }

  if (/t_tail/.test(lower) && /\bf\b|focus/.test(lower) && /\*|×|product/.test(lower)) {
    hits.push(
      judgeJoin(
        { name: "T_tail", unit: UNITS.T_tail },
        { name: "F", unit: UNITS.F },
      ),
    );
  }
  if (/p_l/.test(lower) && /t_tail/.test(lower)) {
    hits.push(
      judgeJoin(
        { name: "T_tail", unit: UNITS.T_tail },
        { name: "P_L", unit: UNITS.P_L },
      ),
    );
  }
  return hits;
}

export function monitorLoadsLrr(): false {
  return false;
}

export function supervisorOccupiesResearch(_id: string): false {
  return false;
}
