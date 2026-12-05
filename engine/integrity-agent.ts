/** SI occupant: load-bearing words only. LCD is a separate occupant (lcd-lens) and skips when there is no data. LRR is not a monitor object. */
export type Deflection = "none" | "acute" | "obtuse";
export type MonitorObject = "semantic-integrity" | "lcd";
export type GlossaryLock = {
  term: string;
  def: string;
  comparativePointers?: string[];
  eliminativeConstraints?: string[];
};
export type ReferentialConstraintLock = {
  term: string;
  comparativePointers?: string[];
  eliminativeConstraints?: string[];
};
export type Quantity = { name: string; unit: string };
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
  at?: import("./diamond3d.ts").EquatorId;
};
/** Three laws judge SI and LCD. They are not a third watch object. */
export const THREE_LAWS_ARE_MONITOR_OBJECT = false;
export const MONITOR_OBJECTS: MonitorObject[] = ["semantic-integrity", "lcd"];
export const TRACK_W_GLOSSARY: GlossaryLock[] = [
  {
    term: "Track W",
    def: "Weight geometry snapshot. Convert-fidelity ore. Not viability.",
    comparativePointers: ["weight geometry snapshot", "convert-fidelity ore"],
    eliminativeConstraints: ["weight geometry", "convert-fidelity"],
  },
  {
    term: "P_L",
    def: "Path capacity: find structure, maintain pathing (not a token), let fail. Never erank. Never Price’s Law as master.",
    comparativePointers: ["path capacity", "find structure", "maintain pathing"],
    eliminativeConstraints: ["maintain pathing", "let fail"],
  },
  {
    term: "Shape P̂_L",
    def: "Concentration bookkeeping on dumped mass. Not viability.",
    comparativePointers: ["concentration bookkeeping", "dumped mass"],
    eliminativeConstraints: ["dumped mass"],
  },
];
export const UNITS: Record<string, string> = {
  "P_L": "residual-path-capacity",
  "Shape P̂_L": "dumped-mass",
  "T_tail": "tail-mass",
  F: "focus-fraction",
  erank: "singular-value-proxy",
  "erank-proxy": "singular-value-proxy",
};

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function phrasePattern(phrase: string): string {
  return escapeRegExp(phrase.trim()).replace(/[\s_]+/g, "[\\s_-]+");
}

function mentionsTerm(text: string, term: string): boolean {
  const t = term.trim();
  if (!t) return false;
  const lower = text.toLowerCase();
  if (lower.includes(t.toLowerCase())) return true;
  const spaced = t.replace(/_/g, " ").toLowerCase();
  return spaced !== t.toLowerCase() && lower.includes(spaced);
}

function isGlossaryDefinitionLine(line: string): boolean {
  return /^(?:[-*•]\s*)?(?:glossary\s*:\s*)?[a-z_][a-z0-9_\s-]{0,60}\s*:=/i.test(line.trim());
}

function splitClaimUnits(text: string): string[] {
  const protectedText = text.replace(
    /\b(e\.g|i\.e|vs|cf|sec|fig|eq|approx|ca|al|U\.S)\.\s+/gi,
    "$1\u0000 ",
  );
  return protectedText
    .split(/(?<=[.!?])\s+|\r?\n/)
    .map((u) => u.replace(/\u0000/g, ".").trim())
    .filter((u) => u.length > 0 && !isGlossaryDefinitionLine(u));
}

function hasNegatedNewTerm(line: string): boolean {
  return (
    /\b(?:no|not\s+a|without\s+(?:a\s+|any\s+|introducing\s+a\s+|minting\s+a\s+|coining\s+a\s+)?|refuses?\s+to\s+(?:introduce|mint|coin|use)\s+a|declines?\s+to\s+(?:introduce|mint|coin|use)\s+a|(?:need|needs|needed|require|requires)\s+no|(?:do\s+not|don't|does\s+not|doesn't)\s+(?:need|require|introduce|mint|coin|use)\s+a)\s+(?:new\s+|distinct\s+)?term\b/i.test(
      line,
    ) || /\b(?:new|distinct)\s+term\s+is\s+(?:not|unnecessary|unneeded|superfluous)\b/i.test(line)
  );
}

function hasUnnegatedActiveDropInLine(line: string): boolean {
  const prepDropRe =
    /\b(without|regardless\s+of|irrespective\s+of|independent(?:ly)?\s+of|unconstrained\s+by|not\s+bound\s+by|unbound\s+by|free\s+(?:of|from)|devoid\s+of|lacking)\b/gi;
  for (const m of line.matchAll(prepDropRe)) {
    const idx = m.index ?? 0;
    const before = line.slice(Math.max(0, idx - 56), idx);
    if (
      !/\b(?:never|not|hardly|scarcely|impossible|inconceivable|invalid|meaningless|empty|void|fails?|(?:cannot|can't|could\s+not|couldn't|must\s+not|mustn't|should\s+not|shouldn't|do\s+not|don't|does\s+not|doesn't|did\s+not|didn't|never|refuses?\s+to)\s+(?:ever\s+)?(?:exist|occur|stand|hold|compute|calculate|measure|have|claim|define|establish|verify|seal|assert|report|obtain|achieve|count|treat|call|be)(?:\s+[a-z0-9_-]+){0,3}|no\s+[a-z0-9_-]+)\s*$/i.test(
        before,
      ) &&
      !/\b(?:introduce|mint|coin|use)\s+a\s+(?:new|distinct)\s+term\b/i.test(line)
    ) {
      return true;
    }
  }
  const verbDropRe =
    /\b(drops?|dropped|dropping|omits?|omitted|omitting|ignores?|ignored|ignoring|dispenses?\s+with|dispensed\s+with|dispensing\s+with|discards?|discarded|discarding|excludes?|excluded|excluding|eliminates?|eliminated|eliminating|strips?|stripped|stripping|bypasses?|bypassed|bypassing|skips?|skipped|skipping|removes?|removed|removing|waives?|waived|waiving|no\s+need\s+for|no\s+requirement\s+(?:for|of))\b/gi;
  for (const m of line.matchAll(verbDropRe)) {
    const idx = m.index ?? 0;
    const before = line.slice(Math.max(0, idx - 52), idx);
    if (
      !/\b(?:never|not|do\s+not|don't|does\s+not|doesn't|did\s+not|didn't|must\s+not|mustn't|cannot|can't|could\s+not|couldn't|should\s+not|shouldn't|shall\s+not|will\s+not|won't|refuses?\s+to|refusing\s+to|forbids?|prohibits?|without\s+ever|if\s+[a-z0-9_\s-]{1,40}\s+is)\s*(?:ever\s+|silently\s+|simply\s+|merely\s+)?$/i.test(
        before,
      )
    ) {
      return true;
    }
  }
  return /\b(?:(?:does\s+not|doesn't|do\s+not|don't|need\s+not)\s+(?:require|need|include|account\s+for|preserve|enforce)|(?:is|are|was|were|becomes?|became|remains?)\s+(?:now\s+|here\s+|merely\s+|simply\s+|completely\s+|treated\s+as\s+|considered\s+|deemed\s+)?(?:ignored|dropped|omitted|optional|dispensable|unnecessary|secondary|not\s+required|no\s+longer\s+required)|treats?\s+[^.;\n]{1,60}\s+as\s+(?:optional|secondary|dispensable|unnecessary)|(?:just|simply|merely|only)\s+means|reduces?\s+to|boils?\s+down\s+to)\b/i.test(
    line,
  );
}

export function isDeflockProtect(line: string): boolean {
  if (hasNegatedNewTerm(line)) {
    return false;
  }
  const keepsOldTokenOnDrop =
    /\b(?:still\s+(?:call|compute|measure|treat|claim)|comput(?:es?|ed|ing)\s+[a-z0-9_-]+\s+(?:without|regardless\s+of))\b/i.test(
      line,
    );
  const isGenuineTermSplit =
    !keepsOldTokenOnDrop &&
    (/\b(?:introduce|mint|coin|use)\s+a\s+(?:new\s+|distinct\s+)?term\b/i.test(line) ||
      /\b(?:new|distinct)\s+term\b/i.test(line) ||
      /\bpreferred_by_patient\b/i.test(line));
  if (isGenuineTermSplit) {
    return true;
  }
  const hasActiveDrop = hasUnnegatedActiveDropInLine(line);
  if (hasActiveDrop) {
    return false;
  }
  if (
    /\b(?:do\s+not|don't|never|must\s+not|cannot|can't)\s+(?:redefine|stretch|silently)\b/i.test(
      line,
    ) ||
    /\bhold(?:s|ing)?\s+the\s+(?:definition|lock|line)\b/i.test(line) ||
    /\bhonest\s+open\b/i.test(line)
  ) {
    return true;
  }
  return false;
}

export function isExplicitOpenOrPartialScaffold(line: string): boolean {
  return (
    /\b(?:zone\s*2a|partial\s+(?:scaffold|definition|articulation|account|lock)|upward\s+scaffold|provisional\s+(?:scaffold|partial|sense)|working\s+scaffold|incomplete\s+scaffold)\b/i.test(
      line,
    ) ||
    /\b(?:status\s*(?:is|remains|:|=)\s*open|remains?\s+open|marked\s+(?:as\s+)?open|left\s+open|stays?\s+open|epistemic(?:ally)?\s+open|open\s+pending)\b/i.test(
      line,
    ) ||
    /\[\s*(?:open|partial(?:\s+scaffold)?)\s*\]|\(\s*(?:open|partial(?:\s+scaffold)?)\s*\)/i.test(
      line,
    )
  );
}

function isContrapositiveLockEnforcement(unit: string, term: string): boolean {
  if (!mentionsTerm(unit, term)) return false;
  const tPat = phrasePattern(term);
  if (
    new RegExp(
      `(?<!\\b(?:cannot|can't|never|not|do\\s+not|don't|does\\s+not|doesn't|must\\s+not)\\s+)\\b(?:still\\s+(?:call(?:s|ed|ing)?\\s+\\w+\\s+|compute[sd]?\\s+|treat(?:s|ed|ing)?\\s+\\w+\\s+as\\s+)?${tPat}|counts?\\s+as\\s+(?:a\\s+|an\\s+|the\\s+)?${tPat}|declar(?:es?|ed|ing)\\s+${tPat}\\s+true|(?:comput(?:es?|ed|ing)|calculat(?:es?|ed|ing)|measur(?:es?|ed|ing)|report(?:s|ed|ing)?)\\s+${tPat}\\s+without)(?=$|[^a-z0-9_])`,
      "i",
    ).test(unit)
  ) {
    return false;
  }
  return (
    new RegExp(
      `\\b(?:is\\s+not|are\\s+not|isn't|aren't|was\\s+not|were\\s+not|never\\s+(?:a\\s+|an\\s+|the\\s+)?|not\\s+(?:a\\s+|an\\s+|the\\s+|true\\s+|valid\\s+|real\\s+|genuine\\s+)?|non-|fails?\\s+to\\s+(?:be|count\\s+as|qualify\\s+as)|cannot\\s+(?:be|count\\s+as|qualify\\s+as)|can't\\s+(?:be|count\\s+as|qualify\\s+as)|does\\s+not\\s+(?:count\\s+as|constitute|equal|qualify\\s+as)|doesn't\\s+(?:count\\s+as|constitute|equal|qualify\\s+as))\\s*${tPat}(?=$|[^a-z0-9_])`,
      "i",
    ).test(unit) ||
    new RegExp(
      `(?<=^|[^a-z0-9_])${tPat}\\s+(?:gate\\s+)?(?:=\\s*false|is\\s+false|is\\s+not\\s+(?:met|satisfied|claimed|established|verified|sealed|valid|defined|present|admissible)|remains?\\s+open|stays?\\s+open|is\\s+(?:left\\s+|marked\\s+)?open|status\\s*(?:is|remains|:|=)\\s*open|cannot\\s+be\\s+(?:claimed|sealed|established|verified|asserted|computed|defined)|can't\\s+be\\s+(?:claimed|sealed|established|verified|asserted|computed|defined)|fails?)(?=$|[^a-z0-9_])`,
      "i",
    ).test(unit) ||
    new RegExp(
      `\\b(?:refuses?|refused|refusing|withholds?|withholding|rejects?|rejected|rejecting|forbids?|prohibits?|cannot\\s+claim|can't\\s+claim|do\\s+not\\s+claim|don't\\s+claim|must\\s+not\\s+claim)\\s+(?:the\\s+|any\\s+|to\\s+claim\\s+|to\\s+call\\s+\\w+\\s+)?${tPat}(?:\\s+(?:label|term|gate|claim|status))?(?=$|[^a-z0-9_])`,
      "i",
    ).test(unit)
  );
}

const DROP_FILLER =
  "(?:any|the|a|an|all|its|their|our|this|that|these|those|such|real|actual|explicit|strict|prior|required|mandatory|locked|accounting\\s+for|requiring|needing|having|tracking|preserving|enforcing|applying|considering|including|deducting|subtracting|reference\\s+to|regard\\s+to|respect\\s+to)";
const OPT_DROP_FILLERS = `(?:\\s+${DROP_FILLER}){0,4}`;
const COPULA_SOURCE =
  "(?:is|are|was|were|be|been|being|becomes?|became|remains?|remained|gets?|got|renders?|rendered|can\\s+be|may\\s+be|might\\s+be|could\\s+be|is\\s+treated\\s+as|are\\s+treated\\s+as|was\\s+treated\\s+as|were\\s+treated\\s+as|is\\s+considered(?:\\s+to\\s+be)?|are\\s+considered(?:\\s+to\\s+be)?|is\\s+deemed(?:\\s+to\\s+be)?|is\\s+regarded\\s+as|is\\s+viewed\\s+as|is\\s+declared(?:\\s+to\\s+be)?)";
const MOD_SOURCE =
  "(?:now|here|merely|simply|completely|entirely|wholly|largely|effectively|essentially|strictly|purely|treated\\s+as|considered(?:\\s+to\\s+be)?|deemed(?:\\s+to\\s+be)?|regarded\\s+as|viewed\\s+as)";
const DEMOTED_SOURCE =
  "(?:dropped|ignored|omitted|optional|dispensable|unnecessary|secondary|eliminated|excluded|discarded|bypassed|skipped|removed|suppressed|waived|non-?essential|inessential|non-?binding|incidental|ancillary|peripheral|superfluous|redundant|irrelevant|unneeded|not\\s+required|not\\s+needed|not\\s+necessary|not\\s+essential|no\\s+longer\\s+(?:required|needed|necessary|binding|essential)|set\\s+aside)";

export function detectDroppedConstraintRupture(
  lock: ReferentialConstraintLock,
  claim: string,
  opts?: { requireTermMention?: boolean },
): string | null {
  const constraints = lock.eliminativeConstraints ?? [];
  if (constraints.length === 0) {
    return null;
  }
  const requireTerm = opts?.requireTermMention ?? true;
  if (requireTerm && !mentionsTerm(claim, lock.term)) {
    return null;
  }

  const units = splitClaimUnits(claim);
  if (units.length === 0) {
    return null;
  }

  if (requireTerm) {
    const hasPositiveTermMention = units.some(
      (u) => mentionsTerm(u, lock.term) && !isContrapositiveLockEnforcement(u, lock.term),
    );
    if (!hasPositiveTermMention) {
      return null;
    }
  }

  const pointers = lock.comparativePointers ?? [];
  const tPat = phrasePattern(lock.term);

  for (const line of units) {
    if (isDeflockProtect(line)) continue;
    if (isContrapositiveLockEnforcement(line, lock.term)) continue;

    for (const rawConstraint of constraints) {
      const cTrim = rawConstraint.trim();
      if (!cTrim) continue;
      const cPat = phrasePattern(cTrim);

      // Family 1a: without-type prepositions + optional determiners/gerund fillers
      const withoutRe = new RegExp(
        `\\b(without|regardless\\s+of|irrespective\\s+of|independent(?:ly)?\\s+of|unconstrained\\s+by|not\\s+bound\\s+by|unbound\\s+by|free\\s+(?:of|from)|devoid\\s+of|absent|lacking)${OPT_DROP_FILLERS}\\s+${cPat}(?=$|[^a-z0-9_])`,
        "gi",
      );
      for (const m of line.matchAll(withoutRe)) {
        const idx = m.index ?? 0;
        const before = line.slice(Math.max(0, idx - 56), idx);
        if (
          !/\b(?:never|not|hardly|scarcely|impossible|inconceivable|invalid|meaningless|empty|void|fails?|(?:cannot|can't|could\s+not|couldn't|must\s+not|mustn't|should\s+not|shouldn't|do\s+not|don't|does\s+not|doesn't|did\s+not|didn't|never|refuses?\s+to)\s+(?:ever\s+)?(?:exist|occur|stand|hold|compute|calculate|measure|have|claim|define|establish|verify|seal|assert|report|obtain|achieve|count|treat|call|be)(?:\s+[a-z0-9_-]+){0,3}|no\s+[a-z0-9_-]+)\s*$/i.test(
            before,
          )
        ) {
          return rawConstraint;
        }
      }

      // Family 1b: active drop/omit/ignore/dispense verbs & noun phrases
      const verbDropRe = new RegExp(
        `\\b(drops?|dropped|dropping|omits?|omitted|omitting|ignores?|ignored|ignoring|dispenses?\\s+with|dispensed\\s+with|dispensing\\s+with|discards?|discarded|discarding|excludes?|excluded|excluding|eliminates?|eliminated|eliminating|strips?|stripped|stripping|bypasses?|bypassed|bypassing|skips?|skipped|skipping|removes?|removed|removing|waives?|waived|waiving|no\\s+need\\s+for|no\\s+requirement\\s+(?:for|of))${OPT_DROP_FILLERS}\\s+${cPat}(?=$|[^a-z0-9_])`,
        "gi",
      );
      for (const m of line.matchAll(verbDropRe)) {
        const idx = m.index ?? 0;
        const before = line.slice(Math.max(0, idx - 52), idx);
        if (
          !/\b(?:never|not|do\s+not|don't|does\s+not|doesn't|did\s+not|didn't|must\s+not|mustn't|cannot|can't|could\s+not|couldn't|should\s+not|shouldn't|shall\s+not|will\s+not|won't|refuses?\s+to|refusing\s+to|forbids?|prohibits?|without\s+ever)\s+(?:ever\s+|silently\s+|simply\s+|merely\s+)?$/i.test(
            before,
          )
        ) {
          return rawConstraint;
        }
      }

      // Family 1c: does not require / need not account for
      const notRequireRe = new RegExp(
        `\\b(?:does\\s+not|doesn't|do\\s+not|don't|need\\s+not)\\s+(?:require|need|include|account\\s+for|preserve|enforce)${OPT_DROP_FILLERS}\\s+${cPat}(?=$|[^a-z0-9_])`,
        "gi",
      );
      for (const m of line.matchAll(notRequireRe)) {
        const idx = m.index ?? 0;
        const before = line.slice(Math.max(0, idx - 36), idx);
        if (!/\b(?:false\s+that|never\s+claim\s+that|not\s+true\s+that)\s*$/i.test(before)) {
          return rawConstraint;
        }
      }

      // Family 2a: post-copula demotion/negation predicates
      const postCopulaRe = new RegExp(
        `(?<=^|[^a-z0-9_])${cPat}(?:\\s+(?:requirement|requirements|constraint|constraints|condition|conditions|criterion|criteria|term|factor))?\\s+${COPULA_SOURCE}(?:\\s+${MOD_SOURCE}){0,3}\\s+${DEMOTED_SOURCE}(?=$|[^a-z0-9_])`,
        "i",
      );
      if (postCopulaRe.test(line)) {
        return rawConstraint;
      }

      // Family 2b: active treat(s)/consider(s)/deem(s) <c> as optional/secondary/dispensable
      const treatDemoteRe = new RegExp(
        `\\b(?:treats?|treating|considers?|considering|regards?|regarding|views?|viewing|deems?|deeming|declares?|declaring|renders?|rendering|makes?|making)${OPT_DROP_FILLERS}\\s+${cPat}\\s+(?:as\\s+|to\\s+be\\s+)?${DEMOTED_SOURCE}(?=$|[^a-z0-9_])`,
        "gi",
      );
      for (const m of line.matchAll(treatDemoteRe)) {
        const idx = m.index ?? 0;
        const before = line.slice(Math.max(0, idx - 52), idx);
        if (
          !/\b(?:never|not|do\s+not|don't|does\s+not|doesn't|did\s+not|didn't|must\s+not|mustn't|cannot|can't|could\s+not|couldn't|should\s+not|shouldn't|shall\s+not|will\s+not|won't|refuses?\s+to|refusing\s+to|forbids?|prohibits?)\s+(?:ever\s+|silently\s+|simply\s+|merely\s+)?$/i.test(
            before,
          )
        ) {
          return rawConstraint;
        }
      }
    }

    // Family 3: Unmarked Zone 2A partial-definition equivalence collapse (B => A dilution)
    if (!isExplicitOpenOrPartialScaffold(line)) {
      if (
        (!requireTerm || mentionsTerm(line, lock.term)) &&
        (/\b(?:eliminative\s+constraints?|required\s+constraints?|locked\s+constraints?)\s+(?:is|are|was|were|becomes?|remains?|can\s+be|may\s+be|treated\s+as|considered)\s+(?:now\s+|merely\s+|completely\s+|treated\s+as\s+)?(?:dropped|ignored|omitted|optional|dispensable|unnecessary|secondary|non-?essential|inessential|non-?binding)\b/i.test(
          line,
        ) ||
          /\bwithout\s+(?:any\s+|its\s+|the\s+)?(?:eliminative|required)\s+constraints?\b/i.test(
            line,
          ))
      ) {
        return constraints[0];
      }

      for (const ptr of pointers) {
        const pTrim = ptr.trim();
        if (!pTrim) continue;
        const pPat = phrasePattern(pTrim);
        const converseRe = new RegExp(
          `(?:\\b(?:any|every|all|each|whatever\\s+is(?:\\s+a|\\s+an)?)\\s+(?:mere\\s+|pure\\s+|simple\\s+)?${pPat}\\b[^.;\\n]{0,80}\\b(?:is|are|counts?\\s+as|equals?|equates?\\s+to|constitutes?|qualifies\\s+as)\\s+(?:a\\s+|an\\s+|the\\s+)?${tPat}|(?<=^|[^a-z0-9_])${pPat}\\s+alone\\s+(?:is|counts?\\s+as|suffices?\\s+for|establishes|equals?)\\s+(?:a\\s+|an\\s+|the\\s+)?${tPat})(?=$|[^a-z0-9_])`,
          "i",
        );
        if (converseRe.test(line)) {
          const missing = constraints.find(
            (c) => c.trim() && !new RegExp(phrasePattern(c), "i").test(line),
          );
          if (missing) return missing;
        }
      }

      const reductiveDefRe = new RegExp(
        `(?<=^|[^a-z0-9_])${tPat}\\s+(?:is\\s+defined\\s+(?:solely|merely|simply|purely|exclusively|only)?\\s*as|is\\s+redefined\\s+as|(?:just|simply|merely|only)\\s+means|means\\s+(?:solely|merely|simply|purely|only|nothing\\s+more\\s+than|nothing\\s+but)|equates?\\s+(?:solely\\s+|merely\\s+|simply\\s+|directly\\s+)?to|is\\s+(?:identical|equivalent|synonymous)\\s+(?:to|with)|reduces?\\s+to|boils?\\s+down\\s+to|amounts?\\s+to|is\\s+(?:merely|simply|solely|purely|exclusively|just|only|nothing\\s+more\\s+than|nothing\\s+but)|:=)`,
        "i",
      );
      const bareReductiveSense =
        !requireTerm &&
        /^(?:merely|simply|solely|purely|exclusively|just|only|nothing\s+more\s+than|nothing\s+but)\b/i.test(
          line,
        );
      if (
        (reductiveDefRe.test(line) || bareReductiveSense) &&
        pointers.some((p) => p.trim() && new RegExp(phrasePattern(p), "i").test(line))
      ) {
        const missing = constraints.find(
          (c) => c.trim() && !new RegExp(phrasePattern(c), "i").test(line),
        );
        if (missing) return missing;
      }
    }
  }

  return null;
}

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
): IntegrityHit {
  return { object, law, attack, term, lockedDef, usedAs, deflection, action, reroot };
}
export function judgeUse(lock: GlossaryLock, usedAs: string): IntegrityHit {
  const u = usedAs.toLowerCase().trim();
  const d = lock.def.toLowerCase();
  const term = lock.term.toLowerCase();
  if (u === d) {
    return hit("semantic-integrity", "identity", "none", lock.term, lock.def, usedAs, "none", "hold", "");
  }
  if (/\bboth\b.*\bnot\b|\bis and is not\b|\band not\b/.test(u) && term === "p_l") {
    return hit(
      "semantic-integrity",
      "non-contradiction",
      "subversion",
      lock.term,
      lock.def,
      usedAs,
      "obtuse",
      "redirect",
      "Subversion: P_L held as A and not-A. Reference stays residual-path capacity. Drop the other.",
    );
  }
  if (/in between|something in between|sort of both|vague third/.test(u) && term === "p_l") {
    return hit(
      "semantic-integrity",
      "excluded-middle",
      "subversion",
      lock.term,
      lock.def,
      usedAs,
      "obtuse",
      "redirect",
      "Subversion: split hidden in a vague third. Name a new term or keep P_L as residual-path capacity.",
    );
  }
  if (
    term === "p_l" &&
    /\b(greedy|top-?p|top-?k|nucleus|argmax|highest (logit|probabilit))\b/.test(u)
  ) {
    return hit(
      "semantic-integrity",
      "identity",
      "inversion",
      lock.term,
      lock.def,
      usedAs,
      "obtuse",
      "redirect",
      "Inversion: path capacity is Find → Maintain (pathing) → Let-fail. Greedy/top-p are operable knobs, not the path. Not Price’s Law as master.",
    );
  }
  if (term === "p_l" && /\b(hold the token|holding the token|vital token set)\b/.test(u)) {
    return hit(
      "semantic-integrity",
      "identity",
      "inversion",
      lock.term,
      lock.def,
      usedAs,
      "obtuse",
      "redirect",
      "Inversion: maintain pathing structure, not hold a token. Thumb-on-the-scale.",
    );
  }
  const treatsErankAsPl =
    term === "p_l" && /erank|singular.?value|svd/.test(u) && !/never erank/.test(u);
  if (treatsErankAsPl) {
    return hit(
      "semantic-integrity",
      "identity",
      "inversion",
      lock.term,
      lock.def,
      usedAs,
      "obtuse",
      "redirect",
      "Inversion: name P_L kept, referent flipped to erank. Reference stays residual-path capacity. Erank-proxy is Track W ore.",
    );
  }
  const dropped = detectDroppedConstraintRupture(lock, usedAs, { requireTermMention: false });
  if (dropped) {
    return hit(
      "semantic-integrity",
      "identity",
      "subversion",
      lock.term,
      lock.def,
      usedAs,
      "obtuse",
      "redirect",
      `Candidate semantic identity rupture (w != R): token '${lock.term}' retained while required eliminative constraint '${dropped}' was dropped. Mint a distinct term or restore '${dropped}'.`,
    );
  }
  if (d.includes(u) && u.length > 12) {
    return hit("semantic-integrity", "identity", "none", lock.term, lock.def, usedAs, "acute", "hold", "");
  }
  return hit("semantic-integrity", "identity", "none", lock.term, lock.def, usedAs, "acute", "hold", "");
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
export function judgeJoin(a: Quantity, b: Quantity): IntegrityHit {
  if (a.unit === b.unit) {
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
    `No join. ${a.name} (${a.unit}) and ${b.name} (${b.unit}) are incomparable. Do not multiply. Continue with unlike units named.`,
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
/** SI first, then LCD. Never LRR. Never refuse. */
export function monitorLine(
  line: string,
  glossary: GlossaryLock[] = TRACK_W_GLOSSARY,
): IntegrityHit[] {
  const hits: IntegrityHit[] = [];
  const lower = line.toLowerCase();
  const pl = glossary.find((g) => g.term === "P_L") ?? TRACK_W_GLOSSARY.find((g) => g.term === "P_L")!;
  if (/p_l|viability/.test(lower) && /erank/.test(lower)) {
    hits.push(judgeUse(pl, line));
  }
  if (/\bboth\b.*\bnot\b|in between/.test(lower) && /p_l/.test(lower)) {
    hits.push(judgeUse(pl, line));
  }
  for (const lock of glossary) {
    if (hits.some((h) => h.term === lock.term)) continue;
    if (detectDroppedConstraintRupture(lock, line, { requireTermMention: true })) {
      hits.push(judgeUse(lock, line));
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

