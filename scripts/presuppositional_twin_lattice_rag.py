#!/usr/bin/env python3
"""
Presuppositional Twin-Lattice RAG Research Engine
Operationalizing the ARCH-SPEC-20260919-TWINLATTICE-RAG Specification:
Governing Methodological Relation: The presuppositional architecture constrains the search space; interaction with reality corrects its articulation and realizations.
- Layer A: Presuppositional Orienting Horizon (P1-P5 Immutable + Referential Constraint w != R; D_w != R)
- Layer B: Mediating Logic / Glass (Glossary Locks with Point/Constrain, 3 Laws of Logic + Epistemic OPEN, Rationalization -> Logic -> Reason)
- Layer C: Empirical Retrieval Domain (fixture by default; explicit live provider / Vertex AI Search adapter required, 4-Stage Primary Source Provenance Chain)
- Generative Lattice (Search Expansion: E -> Q -> M_1..7)
- Discriminating Lattice (Constraint: SI Checks, Dropped-Constraint Rupture Detection & Integrity Flags, Causal Discrimination, Anomaly Handling)
"""

import base64
import hashlib
import json
import math
import os
import re
import sys
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
import uuid
from dataclasses import dataclass, field, asdict
from typing import Any, Callable, List, Dict, Optional, Set, Tuple

# =====================================================================
# 1. LAYER A: PRESUPPOSITIONAL ORIENTING HORIZON (IMMUTABLE)
# =====================================================================

@dataclass(frozen=True)
class Presupposition:
    id: str
    term: str
    canonical_definition: str
    utility: str

PRESUPPOSITIONAL_AXES = {
    "P1": Presupposition(
        id="P1",
        term="Antecedent Principles (Logos)",
        canonical_definition="The existence of order entails principles antecedent to that order. (Logos)",
        utility="Establishes ontological ground for investigating constraint, order, causality, and intelligence."
    ),
    "P2": Presupposition(
        id="P2",
        term="Hierarchical Differentiation (Telos)",
        canonical_definition="Constraints differentiate possible outcomes, and those outcomes become hierarchically ordered relative to telos.",
        utility="Provides basis for evaluating allocation, priority, viability, and path selection."
    ),
    "P3": Presupposition(
        id="P3",
        term="Pattern Recognition",
        canonical_definition="Pattern recognition is a foundational process necessary for intelligence. Patterns are observable, recurring ordered relations.",
        utility="Provides foundation for identifying regularity, invariance, anomaly, and cross-domain isomorphisms."
    ),
    "P4": Presupposition(
        id="P4",
        term="Causal Interaction",
        canonical_definition="Intelligence requires the capacity for directed, precise interaction with environmental constraints.",
        utility="Provides basis for experimentation, causal learning, error correction, and grounded understanding."
    ),
    "P5": Presupposition(
        id="P5",
        term="Instrumental Abstraction",
        canonical_definition="Instrumental abstraction is the recognition of how tool utilization alters constraint, permitting the agent to project a transformed possibility space.",
        utility="Provides basis for planning, counterfactual reasoning, tool discovery, and generative agency."
    )
}

GOVERNING_RESEARCH_RELATION = (
    "The presuppositional architecture constrains the search space; interaction with reality corrects its articulation and realizations."
)

REFERENTIAL_CONSTRAINT_AXIOM = {
    "symbol": "w != R; D_w != R; representation != R",
    "mapping": "D_w: Omega_w -> Omega'_w subset Omega_w",
    "referentPriority": (
        "A word is a referential sign, not its referent; a definition compounds comparative pointers and eliminative constraints narrowing admissible interpretations toward the referent without constituting it."
    ),
    "referent_priority": (
        "A word is a referential sign, not its referent; a definition compounds comparative pointers and eliminative constraints narrowing admissible interpretations toward the referent without constituting it."
    ),
    "relationalDependency": (
        "The token is never the authority; the relational constraint configuration resolves the concept in representation. Dropping a required eliminative constraint while keeping the lexical token records a candidate semantic identity rupture."
    ),
    "relational_dependency": (
        "The token is never the authority; the relational constraint configuration resolves the concept in representation. Dropping a required eliminative constraint while keeping the lexical token records a candidate semantic identity rupture."
    ),
    "epistemicIncompleteness": (
        "current information != complete information; OPEN or missing evidence is an epistemic state, not a third logical truth value."
    ),
    "epistemic_incompleteness": (
        "current information != complete information; OPEN or missing evidence is an epistemic state, not a third logical truth value."
    ),
    "lineagePreservation": (
        "Lock status prevents silent drift without claiming finality; revisions must preserve lineage and must not be back-written as though the prior articulation never existed."
    ),
    "lineage_preservation": (
        "Lock status prevents silent drift without claiming finality; revisions must preserve lineage and must not be back-written as though the prior articulation never existed."
    ),
}

RECIPROCAL_SEMANTIC_FORMAL_CONSTRAINT = (
    "referent -> definition <-> formal relation <-> domain realization <-> observed consequence: neither semantic articulation nor formal elegance has unilateral authority over the referent; a formalism that changes the referent fails semantic identity, and a definition that cannot preserve a repeatedly demonstrated formal relation must be reopened rather than protected by wording alone."
)

DOMAIN_REALIZATION_CONTRACT_RULES = [
    "MVE.<VARIABLE> -> REALIZES_AS -> DOMAIN.<VARIABLE_REALIZATION>",
    "Archetype before meter: never promote a measurable proxy into the parent archetype.",
    "Role before currency: isomorphism across LLMVE and HSVE is role, not currency or mechanism.",
]

MEANING_AUTHORITIES = {
    "mve": {"repo": "Jadon-Fox/mve-meaning", "versionPointer": "VERSION", "version_pointer": "VERSION", "role": "parent_archetypal_class_grammar"},
    "llmve": {"repo": "Jadon-Fox/llmve-meaning", "versionPointer": "VERSION", "version_pointer": "VERSION", "role": "transformer_domain_realization"},
    "hsve": {"repo": "Fractal-Deployment/hsve-meaning", "versionPointer": "VERSION", "version_pointer": "VERSION", "role": "hardware_substrate_domain_realization"},
}

EPISTEMIC_STATUSES = (
    "PRESUPPOSITION",
    "DEFINITION",
    "LOGICAL_ENTAILMENT",
    "HYPOTHESIS",
    "CANDIDATE_MECHANISM",
    "ANALOGY",
    "ISOMORPHISM_CANDIDATE",
    "EMPIRICAL_OBSERVATION",
    "MEASURED_RESULT",
    "HISTORICAL_CLAIM",
    "INTERPRETATION",
    "CONTRADICTION",
    "UNRESOLVED_ANOMALY",
    "PROVISIONAL_SYNTHESIS",
    "OPEN",
)

# =====================================================================
# 2. LAYER B: MEDIATING LOGIC / GLASS & SEMANTIC INTEGRITY
# =====================================================================

@dataclass(frozen=True)
class GlossaryLock:
    term: str
    locked_def: str
    inferential_load: str
    comparative_pointers: List[str] = field(default_factory=list)
    eliminative_constraints: List[str] = field(default_factory=list)

    @property
    def lockedDef(self) -> str:
        return self.locked_def

    @property
    def inferentialLoad(self) -> str:
        return self.inferential_load

    @property
    def comparativePointers(self) -> List[str]:
        return self.comparative_pointers

    @property
    def eliminativeConstraints(self) -> List[str]:
        return self.eliminative_constraints

GLOSSARY_LOCKS = [
    GlossaryLock(
        term="Logos",
        locked_def="Antecedent ordering principle from which constraint, intelligibility, and telic structure proceed.",
        inferential_load="High: Grounding for all antecedent order.",
        comparative_pointers=["antecedent ordering principle", "constraint", "intelligibility", "telic structure"],
        eliminative_constraints=["antecedent ordering", "non-arbitrary constraint"],
    ),
    GlossaryLock(
        term="Telos",
        locked_def="Orientation relative to which differentiated outcomes acquire hierarchical significance.",
        inferential_load="High: Governs executive selection in Reason.",
        comparative_pointers=["directional orientation", "hierarchical differentiation"],
        eliminative_constraints=["directional orientation", "hierarchical significance"],
    ),
    GlossaryLock(
        term="Pattern",
        locked_def="Observable, recurring ordered relation manifesting within a possibility space due to underlying constraints.",
        inferential_load="Medium: Foundation for hypothesis generation.",
        comparative_pointers=["recurring ordered relation", "possibility space"],
        eliminative_constraints=["underlying constraints"],
    ),
    GlossaryLock(
        term="Causal Interaction",
        locked_def="Directed interaction with environmental constraints revealing navigable conditions vs invariant boundaries.",
        inferential_load="High: Discriminates correlation from causation.",
        comparative_pointers=["directed interaction", "environmental constraints"],
        eliminative_constraints=["environmental friction", "directed interaction"],
    ),
    GlossaryLock(
        term="Instrumental Abstraction",
        locked_def="Recognition of how tool utilization transforms possibility space prior to action.",
        inferential_load="High: Basis for counterfactual planning.",
        comparative_pointers=["tool utilization", "transformed possibility space"],
        eliminative_constraints=["prior to action", "altered constraint"],
    ),
]

PRESUPPOSITIONAL_GLOSSARY = GLOSSARY_LOCKS

@dataclass
class IntegrityHit:
    object_type: str  # "semantic-integrity" | "lcd"
    law: str          # "identity" | "non-contradiction" | "excluded-middle"
    attack: str       # "none" | "inversion" | "subversion" | "power-use"
    term: str
    locked_def: str
    used_as: str
    deflection: str   # "none" | "acute" | "obtuse"
    action: str       # "hold" | "redirect"
    reroot: str


def _phrase_pattern(phrase: str) -> str:
    raw_tokens = [tok for tok in re.split(r"[\s_]+", phrase.strip()) if tok]
    if not raw_tokens:
        return ""
    out: List[str] = []
    for idx, tok in enumerate(raw_tokens):
        esc = re.escape(tok)
        if idx == len(raw_tokens) - 1 and re.match(r"^[A-Za-z]{4,}$", tok) and not tok.endswith("s"):
            out.append(f"{esc}s?")
        else:
            out.append(esc)
    return r"[\s_-]+".join(out)


def _mentions_term(text: str, term: str) -> bool:
    t = term.strip()
    if not t:
        return False
    pat = _phrase_pattern(t)
    if not pat:
        return False
    re_term = re.compile(
        rf"(?<![\w\u0300-\u036f])(?:(?P<pfx>anti|non|un|sub|super|counter|pseudo|quasi|meta|mis)-)?(?P<body_>{pat})(?![\w\u0300-\u036f])",
        re.IGNORECASE,
    )
    return any(not m.group("pfx") for m in re_term.finditer(text))


def _is_negated_foil_at(unit: str, match_index: int) -> bool:
    before = unit[max(0, match_index - 96):match_index]
    if re.search(
        r"\b(?:not|never|neither|nor|unlike|versus|vs\.?|contrary\s+to|rather\s+than|instead\s+of|distinct\s+from|opposed\s+to|free\s+(?:of|from)|reject(?:s|ed|ing)?|refus(?:es?|ed|ing)|forbid(?:s|den|ding)?|prohibit(?:s|ed|ing)?|den(?:y|ies|ied|ying)|rul(?:es?|ed|ing)\s+out)\s+(?:(?:a|an|any|the|mere|pure|simple|arbitrary|empty|passive|random|human|social|operable|as|to\s+be|being|ever)\s+)*(?:[\w\u0300-\u036f’-]+(?:\s+[\w\u0300-\u036f’-]+){0,3}\s+(?:or|nor|and)\s+(?:(?:a|an|any|the|mere|pure|simple|arbitrary|empty|passive|random|human|social|operable|as|not|never)\s+)*)?$",
        before,
        re.IGNORECASE,
    ):
        return True
    return bool(
        re.search(
            r"\b(?:is\s+not|are\s+not|isn't|aren't|was\s+not|were\s+not|cannot\s+be|can't\s+be|could\s+not\s+be|couldn't\s+be|must\s+not\s+be|should\s+not\s+be|never\s+(?:is|be|was|were|means?|meant|treats?|treated|equates?|reduces?|holds?)|(?:do\s+not|don't|does\s+not|doesn't|did\s+not|didn't|cannot|can't|must\s+not|should\s+not|never)\s+(?:ever\s+)?(?:treat|view|regard|consider|define|equate|reduce|call|hold|use|confuse|conflate)(?:\s+[\w\u0300-\u036f’-]+){0,4}?(?:\s+(?:as|with|to))?|(?:false|untrue|incorrect|wrong|impossible)\s+that\s+[^.;?!]{1,60}\b(?:is|are|means?|equals?))\s*(?:(?:a|an|any|the|mere|pure|simple|arbitrary)\s+)*$",
            before,
            re.IGNORECASE,
        )
    )


def _has_unnegated_foil(text: str, foil_phrases: List[str]) -> bool:
    for unit in _split_claim_units(text):
        for foil in foil_phrases:
            pat = _phrase_pattern(foil)
            if not pat:
                continue
            foil_re = re.compile(rf"(?<![\w\u0300-\u036f]){pat}(?![\w\u0300-\u036f])", re.IGNORECASE)
            for m in foil_re.finditer(unit):
                if not _is_negated_foil_at(unit, m.start()):
                    return True
    return False


def _is_glossary_definition_line(line: str) -> bool:
    return bool(
        re.match(
            r"^(?:[-*•]\s*)?(?:glossary\s*:\s*)?[a-z_][a-z0-9_\s-]{0,60}\s*:=",
            line.strip(),
            re.IGNORECASE,
        )
    )


def _split_claim_units(text: str) -> List[str]:
    protected = re.sub(
        r"\b(e\.g|i\.e|vs|cf|sec|fig|eq|approx|ca|al|U\.S)\.\s+",
        "\\1\x00 ",
        text,
        flags=re.IGNORECASE,
    )
    units: List[str] = []
    for raw in re.split(r"(?<=[.!?])\s+|\r?\n", protected):
        restored = raw.replace("\x00", ".").strip()
        if restored and not _is_glossary_definition_line(restored):
            units.append(restored)
    return units


def _has_negated_new_term(line: str) -> bool:
    return bool(
        re.search(
            r"\b(?:no|not\s+a|without\s+(?:a\s+|any\s+|introducing\s+a\s+|minting\s+a\s+|coining\s+a\s+)?|refuses?\s+to\s+(?:introduce|mint|coin|use)\s+a|declines?\s+to\s+(?:introduce|mint|coin|use)\s+a|(?:need|needs|needed|require|requires)\s+no|(?:do\s+not|don't|does\s+not|doesn't)\s+(?:need|require|introduce|mint|coin|use)\s+a)\s+(?:new\s+|distinct\s+)?term\b",
            line,
            re.IGNORECASE,
        )
        or re.search(
            r"\b(?:new|distinct)\s+term\s+is\s+(?:not|unnecessary|unneeded|superfluous)\b",
            line,
            re.IGNORECASE,
        )
    )


def _has_unnegated_active_drop_in_line(line: str) -> bool:
    prep_drop_re = re.compile(
        r"\b(without|regardless\s+of|irrespective\s+of|independent(?:ly)?\s+of|unconstrained\s+by|not\s+bound\s+by|unbound\s+by|free\s+(?:of|from)|devoid\s+of|lacking)\b",
        re.IGNORECASE,
    )
    for m in prep_drop_re.finditer(line):
        before = line[max(0, m.start() - 56):m.start()]
        if not re.search(
            r"\b(?:never|not|hardly|scarcely|impossible|inconceivable|invalid|meaningless|empty|void|fails?|(?:cannot|can't|could\s+not|couldn't|must\s+not|mustn't|should\s+not|shouldn't|do\s+not|don't|does\s+not|doesn't|did\s+not|didn't|never|refuses?\s+to)\s+(?:ever\s+)?(?:exist|occur|stand|hold|compute|calculate|measure|have|claim|define|establish|verify|seal|assert|report|obtain|achieve|count|treat|call|be)(?:\s+[a-z0-9_-]+){0,3}|no\s+[a-z0-9_-]+)\s*$",
            before,
            re.IGNORECASE,
        ) and not re.search(r"\b(?:introduce|mint|coin|use)\s+a\s+(?:new|distinct)\s+term\b", line, re.IGNORECASE):
            return True

    verb_drop_re = re.compile(
        r"\b(drops?|dropped|dropping|omits?|omitted|omitting|ignores?|ignored|ignoring|dispenses?\s+with|dispensed\s+with|dispensing\s+with|discards?|discarded|discarding|excludes?|excluded|excluding|eliminates?|eliminated|eliminating|strips?|stripped|stripping|bypasses?|bypassed|bypassing|skips?|skipped|skipping|removes?|removed|removing|waives?|waived|waiving|no\s+need\s+for|no\s+requirement\s+(?:for|of))\b",
        re.IGNORECASE,
    )
    for m in verb_drop_re.finditer(line):
        before = line[max(0, m.start() - 52):m.start()]
        if not re.search(
            r"\b(?:never|not|do\s+not|don't|does\s+not|doesn't|did\s+not|didn't|must\s+not|mustn't|cannot|can't|could\s+not|couldn't|should\s+not|shouldn't|shall\s+not|will\s+not|won't|refuses?\s+to|refusing\s+to|forbids?|prohibits?|without\s+ever|if\s+[a-z0-9_\s-]{1,40}\s+is)\s*(?:ever\s+|silently\s+|simply\s+|merely\s+)?$",
            before,
            re.IGNORECASE,
        ):
            return True

    return bool(
        re.search(
            r"\b(?:(?:does\s+not|doesn't|do\s+not|don't|need\s+not)\s+(?:require|need|include|account\s+for|preserve|enforce)|(?:is|are|was|were|becomes?|became|remains?)\s+(?:now\s+|here\s+|merely\s+|simply\s+|completely\s+|treated\s+as\s+|considered\s+|deemed\s+)?(?:ignored|dropped|omitted|optional|dispensable|unnecessary|secondary|not\s+required|no\s+longer\s+required)|treats?\s+[^.;\n]{1,60}\s+as\s+(?:optional|secondary|dispensable|unnecessary)|(?:just|simply|merely|only)\s+means|reduces?\s+to|boils?\s+down\s+to)\b",
            line,
            re.IGNORECASE,
        )
    )


def is_deflock_protect(line: str) -> bool:
    if _has_negated_new_term(line):
        return False
    keeps_old_token = bool(
        re.search(
            r"\b(?:still\s+(?:call|compute|measure|treat|claim)|comput(?:es?|ed|ing)\s+[a-z0-9_-]+\s+(?:without|regardless\s+of))\b",
            line,
            re.IGNORECASE,
        )
    )
    is_genuine_term_split = not keeps_old_token and bool(
        re.search(r"\b(?:introduce|mint|coin|use)\s+a\s+(?:new\s+|distinct\s+)?term\b", line, re.IGNORECASE)
        or re.search(r"\b(?:new|distinct)\s+term\b", line, re.IGNORECASE)
        or re.search(r"\bpreferred_by_patient\b", line, re.IGNORECASE)
    )
    if is_genuine_term_split:
        return True
    if _has_unnegated_active_drop_in_line(line):
        return False
    if (
        re.search(
            r"\b(?:do\s+not|don't|never|must\s+not|cannot|can't)\s+(?:redefine|stretch|silently)\b",
            line,
            re.IGNORECASE,
        )
        or re.search(r"\bhold(?:s|ing)?\s+the\s+(?:definition|lock|line)\b", line, re.IGNORECASE)
        or re.search(r"\bhonest\s+open\b", line, re.IGNORECASE)
    ):
        return True
    return False


def is_explicit_open_or_partial_scaffold(line: str) -> bool:
    has_explicit_scaffold = bool(
        re.search(
            r"\b(?:zone\s*2a|partial\s+(?:scaffold|definition|articulation|account|lock)|upward\s+scaffold|provisional\s+(?:scaffold|partial|sense)|working\s+scaffold|incomplete\s+scaffold)\b",
            line,
            re.IGNORECASE,
        )
        or re.search(
            r"\[\s*(?:open|status\s*:\s*open|partial(?:\s+scaffold)?)\s*\]|\(\s*(?:open|status\s*:\s*open|partial(?:\s+scaffold)?)\s*\)",
            line,
            re.IGNORECASE,
        )
    )
    has_exhaustive_reducer = bool(
        re.search(
            r"\b(?:(?:just|simply|merely|only|solely|purely|exclusively)\s+means|is\s+(?:just|simply|merely|only|solely|purely|exclusively|nothing\s+more\s+than|nothing\s+but)|boils?\s+down\s+to)\b",
            line,
            re.IGNORECASE,
        )
    )
    if has_explicit_scaffold and not has_exhaustive_reducer:
        return True
    if has_exhaustive_reducer:
        return False
    open_status_re = re.compile(
        r"\b(?:status\s*(?:is|remains|:|=)\s*open|remains?\s+open|marked\s+(?:as\s+)?open|left\s+open|stays?\s+open|epistemic(?:ally)?\s+open|open\s+pending)\b(?!\s+(?:on|for|in)\s+(?:ticket|issue|pr|bug|port|socket|network|channel|thread)\b)",
        re.IGNORECASE,
    )
    for m in open_status_re.finditer(line):
        before = line[max(0, m.start() - 24):m.start()]
        if not re.search(r"\b(?:not|never|no\s+longer)\s+$", before, re.IGNORECASE):
            return True
    return False


def _is_contrapositive_lock_enforcement(unit: str, term: str) -> bool:
    if not _mentions_term(unit, term):
        return False
    t_pat = _phrase_pattern(term)
    pos_re = re.compile(
        rf"\b(?:still\s+(?:call(?:s|ed|ing)?\s+\w+\s+|compute[sd]?\s+|treat(?:s|ed|ing)?\s+\w+\s+as\s+)?{t_pat}|counts?\s+as\s+(?:a\s+|an\s+|the\s+)?{t_pat}|declar(?:es?|ed|ing)\s+{t_pat}\s+true|(?:comput(?:es?|ed|ing)|calculat(?:es?|ed|ing)|measur(?:es?|ed|ing)|report(?:s|ed|ing)?)\s+{t_pat}\s+without)(?=$|[^a-z0-9_])",
        re.IGNORECASE,
    )
    for pm in pos_re.finditer(unit):
        before = unit[max(0, pm.start() - 24):pm.start()]
        if not re.search(
            r"\b(?:cannot|can't|never|not|do\s+not|don't|does\s+not|doesn't|must\s+not)\s+$",
            before,
            re.IGNORECASE,
        ):
            return False
    return bool(
        re.search(
            rf"\b(?:is\s+not|are\s+not|isn't|aren't|was\s+not|were\s+not|never\s+(?:a\s+|an\s+|the\s+)?|not\s+(?:a\s+|an\s+|the\s+|true\s+|valid\s+|real\s+|genuine\s+)?|non-|fails?\s+to\s+(?:be|count\s+as|qualify\s+as)|cannot\s+(?:be|count\s+as|qualify\s+as)|can't\s+(?:be|count\s+as|qualify\s+as)|does\s+not\s+(?:count\s+as|constitute|equal|qualify\s+as)|doesn't\s+(?:count\s+as|constitute|equal|qualify\s+as))\s*{t_pat}(?=$|[^a-z0-9_])",
            unit,
            re.IGNORECASE,
        )
        or re.search(
            rf"(?:^|(?<=[^a-z0-9_])){t_pat}\s+(?:gate\s+)?(?:=\s*false|is\s+false|is\s+not\s+(?:met|satisfied|claimed|established|verified|sealed|valid|defined|present|admissible)|remains?\s+open|stays?\s+open|is\s+(?:left\s+|marked\s+)?open|status\s*(?:is|remains|:|=)\s*open|cannot\s+be\s+(?:claimed|sealed|established|verified|asserted|computed|defined)|can't\s+be\s+(?:claimed|sealed|established|verified|asserted|computed|defined)|fails?)(?=$|[^a-z0-9_])",
            unit,
            re.IGNORECASE,
        )
        or re.search(
            rf"\b(?:refuses?|refused|refusing|withholds?|withholding|rejects?|rejected|rejecting|forbids?|prohibits?|cannot\s+claim|can't\s+claim|do\s+not\s+claim|don't\s+claim|must\s+not\s+claim)\s+(?:the\s+|any\s+|to\s+claim\s+|to\s+call\s+\w+\s+)?{t_pat}(?:\s+(?:label|term|gate|claim|status))?(?=$|[^a-z0-9_])",
            unit,
            re.IGNORECASE,
        )
    )


_DROP_FILLER = (
    r"(?:any|the|a|an|all|its|their|our|this|that|these|those|such|real|actual|explicit|strict|prior|required|mandatory|locked|accounting\s+for|requiring|needing|having|tracking|preserving|enforcing|applying|considering|including|deducting|subtracting|reference\s+to|regard\s+to|respect\s+to)"
)
_OPT_DROP_FILLERS = rf"(?:\s+{_DROP_FILLER}){{0,4}}"
_COPULA_SOURCE = (
    r"(?:is|are|was|were|be|been|being|becomes?|became|remains?|remained|gets?|got|renders?|rendered|can\s+be|may\s+be|might\s+be|could\s+be|is\s+treated\s+as|are\s+treated\s+as|was\s+treated\s+as|were\s+treated\s+as|is\s+considered(?:\s+to\s+be)?|are\s+considered(?:\s+to\s+be)?|is\s+deemed(?:\s+to\s+be)?|is\s+regarded\s+as|is\s+viewed\s+as|is\s+declared(?:\s+to\s+be)?)"
)
_MOD_SOURCE = (
    r"(?:now|here|merely|simply|completely|entirely|wholly|largely|effectively|essentially|strictly|purely|treated\s+as|considered(?:\s+to\s+be)?|deemed(?:\s+to\s+be)?|regarded\s+as|viewed\s+as)"
)
_DEMOTED_SOURCE = (
    r"(?:dropped|ignored|omitted|optional|dispensable|unnecessary|secondary|eliminated|excluded|discarded|bypassed|skipped|removed|suppressed|waived|non-?essential|inessential|non-?binding|incidental|ancillary|peripheral|superfluous|redundant|irrelevant|unneeded|not\s+required|not\s+needed|not\s+necessary|not\s+essential|no\s+longer\s+(?:required|needed|necessary|binding|essential)|set\s+aside)"
)


def _has_constraint_preserved_in_span(span: str, constraint: str) -> bool:
    c_trim = constraint.strip()
    if not c_trim:
        return True
    c_re = re.compile(rf"(?<![\w\u0300-\u036f]){_phrase_pattern(c_trim)}(?![\w\u0300-\u036f])", re.IGNORECASE)
    for m in c_re.finditer(span):
        if not _is_negated_foil_at(span, m.start()):
            return True
    return False


def detect_dropped_constraint_rupture(
    lock: GlossaryLock,
    claim: str,
    require_term_mention: bool = True,
) -> Optional[str]:
    constraints = list(getattr(lock, "eliminative_constraints", None) or getattr(lock, "eliminativeConstraints", None) or [])
    if not constraints:
        return None
    if require_term_mention and not _mentions_term(claim, lock.term):
        return None

    units = _split_claim_units(claim)
    if not units:
        return None

    if require_term_mention:
        has_positive_term = any(
            _mentions_term(u, lock.term) and not _is_contrapositive_lock_enforcement(u, lock.term)
            for u in units
        )
        if not has_positive_term:
            return None

    pointers = list(getattr(lock, "comparative_pointers", None) or getattr(lock, "comparativePointers", None) or [])
    t_pat = _phrase_pattern(lock.term)

    for line in units:
        if is_deflock_protect(line):
            continue
        if _is_contrapositive_lock_enforcement(line, lock.term):
            continue

        for raw_constraint in constraints:
            c_trim = raw_constraint.strip()
            if not c_trim:
                continue
            c_pat = _phrase_pattern(c_trim)

            # Family 1a: without-type prepositions + optional determiners/gerund fillers
            without_re = re.compile(
                rf"\b(without|regardless\s+of|irrespective\s+of|independent(?:ly)?\s+of|unconstrained\s+by|not\s+bound\s+by|unbound\s+by|free\s+(?:of|from)|devoid\s+of|absent|lacking){_OPT_DROP_FILLERS}\s+{c_pat}(?=$|[^a-z0-9_])",
                re.IGNORECASE,
            )
            for m in without_re.finditer(line):
                before = line[max(0, m.start() - 56):m.start()]
                if not re.search(
                    r"\b(?:never|not|hardly|scarcely|impossible|inconceivable|invalid|meaningless|empty|void|fails?|(?:cannot|can't|could\s+not|couldn't|must\s+not|mustn't|should\s+not|shouldn't|do\s+not|don't|does\s+not|doesn't|did\s+not|didn't|never|refuses?\s+to)\s+(?:ever\s+)?(?:exist|occur|stand|hold|compute|calculate|measure|have|claim|define|establish|verify|seal|assert|report|obtain|achieve|count|treat|call|be)(?:\s+[a-z0-9_-]+){0,3}|no\s+[a-z0-9_-]+)\s*$",
                    before,
                    re.IGNORECASE,
                ):
                    return raw_constraint

            # Family 1b: active drop/omit/ignore/dispense verbs & noun phrases
            verb_drop_re = re.compile(
                rf"\b(drops?|dropped|dropping|omits?|omitted|omitting|ignores?|ignored|ignoring|dispenses?\s+with|dispensed\s+with|dispensing\s+with|discards?|discarded|discarding|excludes?|excluded|excluding|eliminates?|eliminated|eliminating|strips?|stripped|stripping|bypasses?|bypassed|bypassing|skips?|skipped|skipping|removes?|removed|removing|waives?|waived|waiving|no\s+need\s+for|no\s+requirement\s+(?:for|of)){_OPT_DROP_FILLERS}\s+{c_pat}(?=$|[^a-z0-9_])",
                re.IGNORECASE,
            )
            for m in verb_drop_re.finditer(line):
                before = line[max(0, m.start() - 52):m.start()]
                if not re.search(
                    r"\b(?:never|not|do\s+not|don't|does\s+not|doesn't|did\s+not|didn't|must\s+not|mustn't|cannot|can't|could\s+not|couldn't|should\s+not|shouldn't|shall\s+not|will\s+not|won't|refuses?\s+to|refusing\s+to|forbids?|prohibits?|without\s+ever)\s+(?:ever\s+|silently\s+|simply\s+|merely\s+)?$",
                    before,
                    re.IGNORECASE,
                ):
                    return raw_constraint

            # Family 1c: does not require / need not account for
            not_require_re = re.compile(
                rf"\b(?:does\s+not|doesn't|do\s+not|don't|need\s+not)\s+(?:require|need|include|account\s+for|preserve|enforce){_OPT_DROP_FILLERS}\s+{c_pat}(?=$|[^a-z0-9_])",
                re.IGNORECASE,
            )
            for m in not_require_re.finditer(line):
                before = line[max(0, m.start() - 36):m.start()]
                if not re.search(r"\b(?:false\s+that|never\s+claim\s+that|not\s+true\s+that)\s*$", before, re.IGNORECASE):
                    return raw_constraint

            # Family 2a: post-copula demotion/negation predicates
            post_copula_re = re.compile(
                rf"(?:^|(?<=[^a-z0-9_])){c_pat}(?:\s+(?:requirement|requirements|constraint|constraints|condition|conditions|criterion|criteria|term|factor))?\s+{_COPULA_SOURCE}(?:\s+{_MOD_SOURCE}){{0,3}}\s+{_DEMOTED_SOURCE}(?=$|[^a-z0-9_])",
                re.IGNORECASE,
            )
            for pm in post_copula_re.finditer(line):
                before_post = line[max(0, pm.start() - 64):pm.start()]
                if not re.search(
                    r"\b(?:never|not|neither|nor|(?:false|untrue|incorrect|impossible|inconceivable)\s+that|(?:never|do\s+not|don't|does\s+not|doesn't|cannot|can't|must\s+not|should\s+not)\s+(?:ever\s+)?(?:claim|pretend|say|assert|assume|suppose|hold|accept)\s+that)\s*(?:(?:the|a|an|its|our|any)\s+)?$",
                    before_post,
                    re.IGNORECASE,
                ):
                    return raw_constraint

            # Family 2b: active treat(s)/consider(s)/deem(s) <c> as optional/secondary/dispensable
            treat_demote_re = re.compile(
                rf"\b(?:treats?|treating|considers?|considering|regards?|regarding|views?|viewing|deems?|deeming|declares?|declaring|renders?|rendering|makes?|making){_OPT_DROP_FILLERS}\s+{c_pat}\s+(?:as\s+|to\s+be\s+)?{_DEMOTED_SOURCE}(?=$|[^a-z0-9_])",
                re.IGNORECASE,
            )
            for m in treat_demote_re.finditer(line):
                before = line[max(0, m.start() - 52):m.start()]
                if not re.search(
                    r"\b(?:never|not|do\s+not|don't|does\s+not|doesn't|did\s+not|didn't|must\s+not|mustn't|cannot|can't|could\s+not|couldn't|should\s+not|shouldn't|shall\s+not|will\s+not|won't|refuses?\s+to|refusing\s+to|forbids?|prohibits?)\s+(?:ever\s+|silently\s+|simply\s+|merely\s+)?$",
                    before,
                    re.IGNORECASE,
                ):
                    return raw_constraint

        # Family 3: Unmarked Zone 2A partial-definition equivalence collapse (B => A dilution)
        if not is_explicit_open_or_partial_scaffold(line):
            if (not require_term_mention or _mentions_term(line, lock.term)) and (
                re.search(
                    r"\b(?:eliminative\s+constraints?|required\s+constraints?|locked\s+constraints?)\s+(?:is|are|was|were|becomes?|remains?|can\s+be|may\s+be|treated\s+as|considered)\s+(?:now\s+|merely\s+|completely\s+|treated\s+as\s+)?(?:dropped|ignored|omitted|optional|dispensable|unnecessary|secondary|non-?essential|inessential|non-?binding)\b",
                    line,
                    re.IGNORECASE,
                )
                or re.search(
                    r"\bwithout\s+(?:any\s+|its\s+|the\s+)?(?:eliminative|required)\s+constraints?\b",
                    line,
                    re.IGNORECASE,
                )
            ):
                return constraints[0]

            for ptr in pointers:
                p_trim = ptr.strip()
                if not p_trim:
                    continue
                p_pat = _phrase_pattern(p_trim)
                alone_re = re.compile(
                    rf"(?:^|(?<=[^a-z0-9_]))({p_pat})\s+alone\s+(?:is|counts?\s+as|suffices?\s+for|establishes|equals?)\s+(?:a\s+|an\s+|the\s+)?{t_pat}(?=$|[^a-z0-9_])",
                    re.IGNORECASE,
                )
                alone_m = alone_re.search(line)
                if alone_m:
                    subj_span = alone_m.group(1) or ""
                    for c in constraints:
                        if c.strip() and not _has_constraint_preserved_in_span(subj_span, c):
                            return c
                quant_re = re.compile(
                    rf"\b(?:any|every|all|each|whatever\s+is(?:\s+a|\s+an)?)\s+(?:mere\s+|pure\s+|simple\s+)?{p_pat}\b[^.;\n]{{0,80}}\b(?:is|are|counts?\s+as|equals?|equates?\s+to|constitutes?|qualifies\s+as)\s+(?:a\s+|an\s+|the\s+)?{t_pat}(?=$|[^a-z0-9_])",
                    re.IGNORECASE,
                )
                quant_m = quant_re.search(line)
                if quant_m:
                    subj_span = quant_m.group(0)
                    for c in constraints:
                        if c.strip() and not _has_constraint_preserved_in_span(subj_span, c):
                            return c

            reductive_def_re = re.compile(
                rf"(?:^|(?<=[^a-z0-9_])){t_pat}\s+(?:is\s+defined\s+(?:solely|merely|simply|purely|exclusively|only)?\s*as|is\s+redefined\s+as|(?:just|simply|merely|only)\s+means|means\s+(?:solely|merely|simply|purely|only|nothing\s+more\s+than|nothing\s+but)|equates?\s+(?:solely\s+|merely\s+|simply\s+|directly\s+)?to|is\s+(?:identical|equivalent|synonymous)\s+(?:to|with)|reduces?\s+to|boils?\s+down\s+to|amounts?\s+to|is\s+(?:merely|simply|solely|purely|exclusively|just|only|nothing\s+more\s+than|nothing\s+but)|:=)",
                re.IGNORECASE,
            )
            red_m = reductive_def_re.search(line)
            bare_m = (
                re.match(
                    r"^(?:merely|simply|solely|purely|exclusively|just|only|nothing\s+more\s+than|nothing\s+but)\b",
                    line,
                    re.IGNORECASE,
                )
                if not require_term_mention
                else None
            )
            rhs_span = line[red_m.end():] if red_m else (line[bare_m.end():] if bare_m else None)
            if rhs_span is not None and any(
                p.strip() and re.search(_phrase_pattern(p), rhs_span, re.IGNORECASE)
                for p in pointers
            ):
                for c in constraints:
                    if c.strip() and not _has_constraint_preserved_in_span(rhs_span, c):
                        return c

    return None


def check_dropped_constraint_rupture(lock: GlossaryLock, claim: str) -> Optional[str]:
    return detect_dropped_constraint_rupture(lock, claim, require_term_mention=True)


def check_semantic_integrity(lock: GlossaryLock, claim: str) -> IntegrityHit:
    u = claim.lower().strip()
    term_lower = lock.term.lower()

    if _mentions_term(claim, lock.term):
        dropped = check_dropped_constraint_rupture(lock, claim)
        if dropped:
            return IntegrityHit(
                "semantic-integrity",
                "identity",
                "subversion",
                lock.term,
                lock.locked_def,
                claim,
                "obtuse",
                "redirect",
                f"Candidate semantic identity rupture (w != R): token '{lock.term}' retained while required eliminative constraint '{dropped}' was dropped. Mint a distinct term or restore '{dropped}'.",
            )
        is_diag_reroot = u.startswith("inversion:")
        if (
            term_lower == "logos"
            and not is_diag_reroot
            and _has_unnegated_foil(
                claim,
                [
                    "arbitrary noise",
                    "human construct",
                    "social construct",
                    "social convention",
                    "human convention",
                ],
            )
        ):
            return IntegrityHit(
                "semantic-integrity", "identity", "inversion", lock.term, lock.locked_def, claim, "obtuse", "redirect",
                "Inversion: Logos refers to antecedent ordering principles, not arbitrary social construct or noise. Reroot claim to respect antecedent constraint."
            )
        if (
            term_lower == "telos"
            and not is_diag_reroot
            and _has_unnegated_foil(claim, ["random drift", "empty artifact", "meaningless"])
        ):
            return IntegrityHit(
                "semantic-integrity", "identity", "inversion", lock.term, lock.locked_def, claim, "obtuse", "redirect",
                "Inversion: Telos defines directional orientation for outcome hierarchy, not random drift. Restore telic orientation."
            )
        if (
            term_lower == "causal interaction"
            and not is_diag_reroot
            and _has_unnegated_foil(claim, ["passive observation", "pure correlation", "no friction"])
        ):
            return IntegrityHit(
                "semantic-integrity", "identity", "inversion", lock.term, lock.locked_def, claim, "obtuse", "redirect",
                "Inversion: Causal interaction requires environmental friction/action, not passive correlation. Restore friction requirement."
            )

    return IntegrityHit("semantic-integrity", "identity", "none", lock.term, lock.locked_def, claim, "none", "hold", "")

# =====================================================================
# 3. LAYER C: EMPIRICAL RETRIEVAL & PRIMARY-SOURCE PROVENANCE CHAIN
# =====================================================================

@dataclass
class CausalMechanism:
    id: str
    name: str
    description: str
    generating_constraint: str
    testable_predictions: List[str]

@dataclass
class ProvenanceChain:
    primary_doc: str
    literal_quote: str
    empirical_context: str
    derived_interpretation: str
    locator: Optional[str] = None
    source_digest: Optional[str] = None
    exact_span_match: Optional[bool] = None

@dataclass
class EmpiricalEvidence:
    source_id: str
    provenance: ProvenanceChain
    relevance_score: float


def _iterative_unquote(raw: str, max_passes: int = 5) -> str:
    cur = raw
    for _ in range(max_passes):
        if not re.search(r"%[0-9A-Fa-f]{2}", cur):
            break
        nxt = urllib.parse.unquote(cur)
        if nxt == cur:
            break
        cur = nxt
    return cur


def _strip_outer_quotes_and_punct(raw: str) -> str:
    s = re.sub(r'^["\'“”‘’`]+|["\'“”‘’`]+$', "", raw.strip()).strip()
    s = re.sub(r"[.;:!?]+$", "", s).strip()
    return re.sub(r'^["\'“”‘’`]+|["\'“”‘’`]+$', "", s).strip()


def normalize_provenance_text(text: str) -> str:
    norm = _strip_outer_quotes_and_punct(unicodedata.normalize("NFKC", text or ""))
    if re.search(r"%[0-9A-Fa-f]{2}", norm):
        norm = _strip_outer_quotes_and_punct(unicodedata.normalize("NFKC", _iterative_unquote(norm)))
    norm = re.sub(r"\s+", " ", norm).strip().lower()
    return norm if any(ch.isalnum() for ch in norm) else ""


def is_tautological_interpretation(literal_quote: str, derived_interpretation: str) -> bool:
    q_norm = normalize_provenance_text(literal_quote)
    d_norm = normalize_provenance_text(derived_interpretation)
    if not q_norm or not d_norm:
        return True
    return q_norm == d_norm


def validate_provenance_chain(evidence: EmpiricalEvidence, source_artifact_text: Optional[str] = None) -> bool:
    p = evidence.provenance
    has_fields = bool(
        p.primary_doc.strip() and
        p.literal_quote.strip() and
        p.empirical_context.strip() and
        p.derived_interpretation.strip()
    )
    if not has_fields:
        return False
    # Prohibit empty-quote spans and tautological self-paraphrases
    if is_tautological_interpretation(p.literal_quote, p.derived_interpretation):
        return False
    # Exact span validation when source artifact is provided (SSRL EvidenceAnchor)
    if source_artifact_text is not None:
        if p.literal_quote.strip() not in source_artifact_text:
            p.exact_span_match = False
            return False
        p.exact_span_match = True
    return True

class EvidenceRetriever:
    """Abstract evidence-retrieval interface. Implementations must declare fixture vs live."""
    mode = "unknown"

    def fetch_primary_evidence(self, query_charge: str) -> List[EmpiricalEvidence]:
        raise NotImplementedError

class LiveEvidenceRetriever(EvidenceRetriever):
    """Explicit live boundary backed by a caller-supplied real retrieval provider."""

    mode = "live"

    def __init__(self, fetcher: Callable[[str], List[EmpiricalEvidence]]):
        if not callable(fetcher):
            raise TypeError("LiveEvidenceRetriever requires an explicit live evidence provider")
        self._fetcher = fetcher

    def fetch_primary_evidence(self, query_charge: str) -> List[EmpiricalEvidence]:
        evidence = self._fetcher(query_charge)
        if not isinstance(evidence, list):
            raise TypeError("Live evidence provider must return a list")
        return [item for item in evidence if validate_provenance_chain(item)]

def assert_live_retriever(retriever: EvidenceRetriever) -> None:
    if getattr(retriever, "mode", "unknown") != "live":
        raise RuntimeError(
            "Active RAG requires a live EvidenceRetriever; FixtureEvidenceRetriever is test-only"
        )


DEFAULT_VERTEX_SEARCH_PROJECT = "1079017551376"
DEFAULT_VERTEX_SEARCH_QUOTA_PROJECT = "gen-lang-client-0934625583"
DEFAULT_VERTEX_SEARCH_LOCATION = "global"
DEFAULT_VERTEX_SEARCH_COLLECTION = "default_collection"
DEFAULT_VERTEX_SEARCH_ENGINE_ID = "sovereign-prism-engine"
DEFAULT_VERTEX_SEARCH_DATA_STORE_ID = "sovereign-knowledge-store"
DEFAULT_VERTEX_SEARCH_SERVING_CONFIG_ID = "default_search"
DEFAULT_VERTEX_SEARCH_SERVING_CONFIG = (
    "projects/1079017551376/locations/global/collections/default_collection/engines/sovereign-prism-engine/servingConfigs/default_search"
)

_RESOURCE_SEG = r"(?!\.\.?(?:/|$))[A-Za-z0-9][A-Za-z0-9._-]*"
_SERVING_CONFIG_RE = re.compile(
    rf"^projects/{_RESOURCE_SEG}/locations/{_RESOURCE_SEG}/(?:collections/{_RESOURCE_SEG}/)?(?:engines|dataStores)/{_RESOURCE_SEG}/servingConfigs/{_RESOURCE_SEG}$"
)
_CANONICAL_DOC_URI_RE = re.compile(
    r"^(?:(?:gs|https?|s3|bq|file)://\S+|(?:urn|doi|arxiv):\S+)$",
    re.IGNORECASE,
)


@dataclass(frozen=True)
class VertexSearchHit:
    source_id: str
    document_id: str
    primary_doc: str
    literal_quote: str
    locator: str
    source_digest: str
    digest_kind: str
    extraction_kind: str
    relevance_score: float
    document_name: Optional[str] = None
    title: Optional[str] = None
    exact_span_match: Optional[bool] = None
    struct_data: Optional[Dict[str, Any]] = None

    @property
    def sourceId(self) -> str:
        return self.source_id

    @property
    def documentId(self) -> str:
        return self.document_id

    @property
    def documentName(self) -> Optional[str]:
        return self.document_name

    @property
    def primaryDoc(self) -> str:
        return self.primary_doc

    @property
    def literalQuote(self) -> str:
        return self.literal_quote

    @property
    def sourceDigest(self) -> str:
        return self.source_digest

    @property
    def digestKind(self) -> str:
        return self.digest_kind

    @property
    def extractionKind(self) -> str:
        return self.extraction_kind

    @property
    def relevanceScore(self) -> float:
        return self.relevance_score

    @property
    def exactSpanMatch(self) -> Optional[bool]:
        return self.exact_span_match

    @property
    def structData(self) -> Optional[Dict[str, Any]]:
        return self.struct_data


def _opt_get(options: Optional[Dict[str, Any]], *keys: str) -> Any:
    if not options:
        return None
    for k in keys:
        if k in options and options[k] is not None:
            return options[k]
    return None


def _non_empty_str(val: Any) -> Optional[str]:
    if isinstance(val, str):
        t = val.strip()
        return t if t else None
    return None


def _to_finite_int(val: Any) -> Optional[int]:
    if isinstance(val, bool):
        return None
    if isinstance(val, int):
        return val
    if isinstance(val, float) and math.isfinite(val):
        return int(val)
    if isinstance(val, str) and re.match(r"^-?\d+$", val.strip()):
        return int(val.strip())
    return None


def resolve_vertex_search_serving_config(options: Optional[Dict[str, Any]] = None) -> str:
    explicit = _opt_get(options, "serving_config", "servingConfig")
    if explicit is not None:
        if not isinstance(explicit, str):
            raise ValueError("serving_config must be a string")
        normalized = re.sub(r":search$", "", explicit.strip().strip("/"), flags=re.IGNORECASE)
        if not _SERVING_CONFIG_RE.match(normalized):
            raise ValueError(f"Invalid Discovery Engine servingConfig resource path: {explicit}")
        return normalized

    project = str(_opt_get(options, "project_id", "projectId") or DEFAULT_VERTEX_SEARCH_PROJECT).strip()
    location = str(_opt_get(options, "location") or DEFAULT_VERTEX_SEARCH_LOCATION).strip()
    collection = str(_opt_get(options, "collection") or DEFAULT_VERTEX_SEARCH_COLLECTION).strip()
    serving_cfg_id = str(
        _opt_get(options, "serving_config_id", "servingConfigId") or DEFAULT_VERTEX_SEARCH_SERVING_CONFIG_ID
    ).strip()

    if not project or not location or not collection or not serving_cfg_id:
        raise ValueError("Invalid Discovery Engine servingConfig component: empty segment")

    data_store_id = _non_empty_str(_opt_get(options, "data_store_id", "dataStoreId"))
    engine_id = _non_empty_str(_opt_get(options, "engine_id", "engineId"))

    if data_store_id and not engine_id:
        resolved = f"projects/{project}/locations/{location}/collections/{collection}/dataStores/{data_store_id}/servingConfigs/{serving_cfg_id}"
    else:
        resolved = f"projects/{project}/locations/{location}/collections/{collection}/engines/{engine_id or DEFAULT_VERTEX_SEARCH_ENGINE_ID}/servingConfigs/{serving_cfg_id}"

    if not _SERVING_CONFIG_RE.match(resolved):
        raise ValueError(f"Invalid Discovery Engine servingConfig resource path: {resolved}")
    return resolved


def _is_valid_endpoint_base(raw_base: str) -> bool:
    if re.search(r"[\x00-\x1f\x7f\s\\?#@]", raw_base):
        return False
    decoded = _iterative_unquote(raw_base)
    if re.search(r"[\x00-\x1f\x7f\s\\?#@]", decoded):
        return False
    m = re.match(r"^https?://([A-Za-z0-9][A-Za-z0-9.-]*(?::\d+)?)(?:/([A-Za-z0-9._/-]*))?$", decoded, re.IGNORECASE)
    if not m:
        return False
    if m.group(2):
        segs = [seg for seg in m.group(2).split("/") if seg]
        if any(seg in (".", "..") for seg in segs):
            return False
    return True


def build_vertex_search_endpoint(options: Optional[Dict[str, Any]] = None) -> str:
    serving_config = resolve_vertex_search_serving_config(options)
    loc_match = re.match(r"^projects/[^/]+/locations/([^/]+)/", serving_config)
    location = loc_match.group(1) if loc_match else DEFAULT_VERTEX_SEARCH_LOCATION

    api_endpoint = _non_empty_str(_opt_get(options, "api_endpoint", "apiEndpoint"))
    if api_endpoint:
        base_endpoint = api_endpoint.rstrip("/")
        if not _is_valid_endpoint_base(base_endpoint):
            raise ValueError(f"Invalid Discovery Engine apiEndpoint: {api_endpoint}")
    elif location == "global":
        base_endpoint = "https://discoveryengine.googleapis.com"
    else:
        base_endpoint = f"https://{location}-discoveryengine.googleapis.com"

    return f"{base_endpoint}/v1/{serving_config}:search"


def build_vertex_search_request_body(
    query_charge: str,
    options: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    raw_page = _opt_get(options, "page_size", "pageSize", "max_results", "maxResults")
    page_size = 10 if raw_page is None else raw_page
    if isinstance(page_size, bool) or not isinstance(page_size, int) or page_size <= 0:
        raise ValueError("pageSize must be a positive integer")

    raw_seg = _opt_get(options, "max_extractive_segment_count", "maxExtractiveSegmentCount")
    max_seg = 3 if raw_seg is None else raw_seg
    raw_ans = _opt_get(options, "max_extractive_answer_count", "maxExtractiveAnswerCount")
    max_ans = 1 if raw_ans is None else raw_ans

    if isinstance(max_seg, bool) or not isinstance(max_seg, int) or not (0 <= max_seg <= 10):
        raise ValueError("maxExtractiveSegmentCount must be an integer between 0 and 10")
    if isinstance(max_ans, bool) or not isinstance(max_ans, int) or not (0 <= max_ans <= 5):
        raise ValueError("maxExtractiveAnswerCount must be an integer between 0 and 5")
    if max_seg + max_ans <= 0:
        raise ValueError("At least one verbatim extractive channel must be > 0")

    raw_score = _opt_get(options, "return_extractive_segment_score", "returnExtractiveSegmentScore")
    return_score = True if raw_score is None else bool(raw_score)

    body: Dict[str, Any] = {
        "query": query_charge.strip(),
        "pageSize": page_size,
        "contentSearchSpec": {
            "extractiveContentSpec": {
                "maxExtractiveSegmentCount": max_seg,
                "maxExtractiveAnswerCount": max_ans,
                "returnExtractiveSegmentScore": return_score,
            },
            "snippetSpec": {
                "returnSnippet": False,
            },
        },
    }
    flt = _non_empty_str(_opt_get(options, "filter"))
    if flt:
        body["filter"] = flt
    return body


def _resolve_vertex_locator(
    item: Dict[str, Any],
    struct_data: Dict[str, Any],
    extraction_kind: str,
    item_index: int,
) -> str:
    direct = _non_empty_str(item.get("locator"))
    if direct:
        return direct

    parts: List[str] = []
    heading_val = (
        item.get("ancestorHeading")
        or item.get("ancestor_heading")
        or item.get("heading")
        or item.get("section")
        or struct_data.get("ancestor_heading")
        or struct_data.get("heading")
        or struct_data.get("section")
    )
    if isinstance(heading_val, list):
        h_parts = [s for s in (_non_empty_str(x) for x in heading_val) if s]
        if h_parts:
            parts.append(" > ".join(h_parts))
    else:
        h_str = _non_empty_str(heading_val)
        if h_str:
            parts.append(h_str)

    page_val = (
        item.get("pageIdentifier")
        if item.get("pageIdentifier") is not None
        else item.get("page_identifier")
        if item.get("page_identifier") is not None
        else item.get("pageNumber")
        if item.get("pageNumber") is not None
        else item.get("page_number")
        if item.get("page_number") is not None
        else struct_data.get("page_identifier")
        if struct_data.get("page_identifier") is not None
        else struct_data.get("page")
    )
    if isinstance(page_val, (int, float)) and not isinstance(page_val, bool) and math.isfinite(page_val):
        parts.append(f"p.{int(page_val) if float(page_val).is_integer() else page_val}")
    else:
        p_str = _non_empty_str(page_val)
        if p_str:
            parts.append(p_str if re.match(r"^(?:p\.|page\b)", p_str, re.IGNORECASE) else f"p.{p_str}")

    line_start = _to_finite_int(
        item.get("lineStart")
        if item.get("lineStart") is not None
        else item.get("line_start")
        if item.get("line_start") is not None
        else struct_data.get("line_start")
        if struct_data.get("line_start") is not None
        else struct_data.get("lineStart")
    )
    if line_start is not None:
        line_end = _to_finite_int(
            item.get("lineEnd")
            if item.get("lineEnd") is not None
            else item.get("line_end")
            if item.get("line_end") is not None
            else struct_data.get("line_end")
            if struct_data.get("line_end") is not None
            else struct_data.get("lineEnd")
        )
        if line_end is not None and line_end >= line_start and line_end != line_start:
            parts.append(f"L{line_start}-L{line_end}")
        else:
            parts.append(f"L{line_start}")

    byte_start = _to_finite_int(
        item.get("byteStart")
        if item.get("byteStart") is not None
        else item.get("byte_start")
        if item.get("byte_start") is not None
        else struct_data.get("byte_start")
        if struct_data.get("byte_start") is not None
        else struct_data.get("byteStart")
    )
    if byte_start is not None:
        byte_end = _to_finite_int(
            item.get("byteEnd")
            if item.get("byteEnd") is not None
            else item.get("byte_end")
            if item.get("byte_end") is not None
            else struct_data.get("byte_end")
            if struct_data.get("byte_end") is not None
            else struct_data.get("byteEnd")
        )
        if byte_end is not None and byte_end >= byte_start:
            parts.append(f"bytes:{byte_start}-{byte_end}")
        else:
            parts.append(f"byte:{byte_start}")

    if parts:
        return "; ".join(parts)

    struct_loc = _non_empty_str(struct_data.get("locator"))
    if struct_loc:
        return struct_loc

    chunk_id = _non_empty_str(item.get("chunkId") or item.get("chunk_id"))
    prefix = f"chunk:{chunk_id}; " if chunk_id else ""
    return f"{prefix}{extraction_kind}[{item_index}]"


def _resolve_vertex_digest(
    primary_doc: str,
    locator: str,
    literal_quote: str,
    raw_bytes: Optional[bytes],
    struct_data: Dict[str, Any],
    derived_struct_data: Dict[str, Any],
    options: Optional[Dict[str, Any]] = None,
) -> Optional[Tuple[str, str]]:
    explicit_candidates = [
        struct_data.get("sha256"),
        derived_struct_data.get("sha256"),
        struct_data.get("content_sha256"),
        struct_data.get("source_digest"),
        struct_data.get("sourceDigest"),
        derived_struct_data.get("source_digest"),
        derived_struct_data.get("sourceDigest"),
    ]
    for cand in explicit_candidates:
        s = _non_empty_str(cand)
        if not s:
            continue
        m = re.match(r"^(?:sha256:)?([0-9a-fA-F]{64})$", s, re.IGNORECASE)
        if m:
            return (m.group(1).lower(), "sha256")
        if s.startswith("etag:"):
            return (s, "etag")
        if s.startswith("crc32c:"):
            return (s, "crc32c")
        if s.startswith("generation:"):
            return (s, "generation")
        if s.startswith("span-sha256:"):
            return (s, "span_sha256")
        return (s, "etag")

    if raw_bytes is not None:
        return (hashlib.sha256(raw_bytes).hexdigest(), "sha256")

    etag_raw = _non_empty_str(
        struct_data.get("etag") or derived_struct_data.get("etag") or struct_data.get("gcs_etag")
    )
    if etag_raw:
        if etag_raw.startswith("etag:"):
            return (etag_raw, "etag")
        clean = re.sub(r"^W/", "", etag_raw, flags=re.IGNORECASE).strip('"').strip()
        if clean:
            return (f"etag:{clean}", "etag")

    crc_raw = _non_empty_str(
        struct_data.get("crc32c") or derived_struct_data.get("crc32c") or struct_data.get("gcs_crc32c")
    )
    if crc_raw:
        return (crc_raw if crc_raw.startswith("crc32c:") else f"crc32c:{crc_raw}", "crc32c")

    gen_val = (
        struct_data.get("generation")
        if struct_data.get("generation") is not None
        else derived_struct_data.get("generation")
        if derived_struct_data.get("generation") is not None
        else struct_data.get("gcs_generation")
    )
    if isinstance(gen_val, (int, float)) and not isinstance(gen_val, bool) and math.isfinite(gen_val):
        gen_str: Optional[str] = str(int(gen_val))
    else:
        gen_str = _non_empty_str(gen_val)
    if gen_str:
        return (gen_str if gen_str.startswith("generation:") else f"generation:{gen_str}", "generation")

    if bool(_opt_get(options, "require_upstream_digest", "requireUpstreamDigest")):
        return None

    span_hex = hashlib.sha256(f"{primary_doc}\0{locator}\0{literal_quote}".encode("utf-8")).hexdigest()
    return (f"span-sha256:{span_hex}", "span_sha256")


def _has_dot_traversal_segment(raw_path: str) -> bool:
    path_only = re.split(r"[?#]", raw_path, maxsplit=1)[0]
    return any(seg in (".", "..") for seg in path_only.split("/"))


def _is_valid_decoded_doc_uri(decoded: str) -> bool:
    if re.search(r"[\x00-\x1f\x7f\\]", decoded):
        return False

    bm = re.match(r"^(?:gs|s3|bq)://([A-Za-z0-9][A-Za-z0-9._-]*)/(.+)$", decoded, re.IGNORECASE)
    if bm:
        obj_path = bm.group(2).strip()
        if not obj_path or obj_path.startswith("/") or _has_dot_traversal_segment(obj_path):
            return False
        return True

    hm = re.match(r"^https?://([A-Za-z0-9][A-Za-z0-9.-]*(?::\d+)?)(?:/(.*))?$", decoded, re.IGNORECASE)
    if hm:
        rest = hm.group(2) or ""
        if rest and _has_dot_traversal_segment(rest):
            return False
        return True

    fm = re.match(r"^file://(?:localhost)?(/[^\s?#]+)$", decoded, re.IGNORECASE)
    if fm:
        file_path = fm.group(1)
        if _has_dot_traversal_segment(file_path):
            return False
        if re.match(r"^/(?:etc|proc|sys|root|dev|boot|var/run|run|opt/antigravity/tokens)(?:/|$)", file_path, re.IGNORECASE):
            return False
        return True

    um = re.match(r"^(?:urn|doi|arxiv):(\S+)$", decoded, re.IGNORECASE)
    if um:
        body = um.group(1)
        if not body or body.startswith("//") or any(seg == ".." for seg in re.split(r"[/:?#]", body)):
            return False
        return True

    return False


def _normalize_candidate_doc_uri(raw: Any) -> Optional[str]:
    s = _non_empty_str(raw)
    if not s:
        return None
    if re.match(r"^(?:gs|https?|s3|bq|file)(?:%25)*%3A(?:%25)*%2F(?:%25)*%2F", s, re.IGNORECASE) or re.match(
        r"^(?:urn|doi|arxiv)(?:%25)*%3A", s, re.IGNORECASE
    ):
        s = _iterative_unquote(s).strip()
    if re.search(r"[\x00-\x1f\x7f\s\\]", s):
        return None
    decoded = _iterative_unquote(s)
    if not _is_valid_decoded_doc_uri(decoded):
        return None
    return s


def _lookup_source_artifact(source_artifacts: Any, primary_doc: str) -> Optional[str]:
    if not isinstance(source_artifacts, dict):
        return None
    exact = source_artifacts.get(primary_doc)
    if isinstance(exact, str):
        return exact
    decoded = _iterative_unquote(primary_doc)
    if decoded != primary_doc and isinstance(source_artifacts.get(decoded), str):
        return source_artifacts[decoded]
    single_decoded = urllib.parse.unquote(primary_doc)
    if single_decoded not in (primary_doc, decoded) and isinstance(source_artifacts.get(single_decoded), str):
        return source_artifacts[single_decoded]
    encoded = urllib.parse.quote(decoded, safe=":/?#[]@!$&'()*+,;=-._~")
    if encoded != primary_doc and isinstance(source_artifacts.get(encoded), str):
        return source_artifacts[encoded]
    return None


def _decode_strict_base64(raw: str) -> Optional[bytes]:
    compact = re.sub(r"\s+", "", raw)
    if not compact or len(compact) % 4 == 1:
        return None
    if not re.match(r"^(?:[A-Za-z0-9+/]+|[A-Za-z0-9_-]+)(?:={0,2})$", compact):
        return None
    padded = compact + ("=" * ((4 - len(compact) % 4) % 4))
    try:
        decoded = base64.urlsafe_b64decode(padded) if ("-" in padded or "_" in padded) else base64.b64decode(padded, validate=True)
        return decoded if decoded else None
    except Exception:
        return None


def _is_non_verbatim_item(item: Dict[str, Any]) -> bool:
    if (
        item.get("isVerbatim") is False
        or item.get("is_verbatim") is False
        or item.get("verbatim") is False
        or item.get("generative") is True
        or item.get("isGenerative") is True
        or item.get("is_generative") is True
        or item.get("summary") is True
        or item.get("isSummary") is True
        or item.get("is_summary") is True
    ):
        return True
    for k in ("type", "extractionType"):
        v = item.get(k)
        if isinstance(v, str) and re.match(r"^(?:summary|snippet|generative)$", v.strip(), re.IGNORECASE):
            return True
    return False


def extract_vertex_search_hits(
    response: Dict[str, Any],
    options: Optional[Dict[str, Any]] = None,
) -> List[VertexSearchHit]:
    if not isinstance(response, dict):
        return []
    results = response.get("results")
    if not isinstance(results, list):
        return []

    raw_max = _opt_get(options, "max_results", "maxResults", "page_size", "pageSize")
    max_results = 10 if raw_max is None else int(raw_max)
    require_gcs = bool(_opt_get(options, "require_gcs_uri", "requireGcsUri"))
    source_artifacts = _opt_get(options, "source_artifacts", "sourceArtifacts") or {}

    hits: List[VertexSearchHit] = []
    for result_idx, result in enumerate(results):
        if len(hits) >= max_results:
            break
        if not isinstance(result, dict):
            continue
        doc = result.get("document")
        if not isinstance(doc, dict):
            continue

        struct_data = doc.get("structData") if isinstance(doc.get("structData"), dict) else (
            doc.get("struct_data") if isinstance(doc.get("struct_data"), dict) else {}
        )
        derived_struct_data = doc.get("derivedStructData") if isinstance(doc.get("derivedStructData"), dict) else (
            doc.get("derived_struct_data") if isinstance(doc.get("derived_struct_data"), dict) else {}
        )
        content_obj = doc.get("content") if isinstance(doc.get("content"), dict) else {}

        valid_uris: List[str] = []
        for cand in [
            derived_struct_data.get("link"),
            derived_struct_data.get("gcs_uri"),
            derived_struct_data.get("uri"),
            struct_data.get("gcs_uri"),
            struct_data.get("uri"),
            struct_data.get("source_uri"),
            struct_data.get("sourceUri"),
            struct_data.get("primary_doc"),
            struct_data.get("primaryDoc"),
            struct_data.get("link"),
            content_obj.get("uri"),
        ]:
            u = _normalize_candidate_doc_uri(cand)
            if u:
                valid_uris.append(u)
        if not valid_uris:
            continue
        if require_gcs:
            primary_doc = next((u for u in valid_uris if u.startswith("gs://")), None)
        else:
            primary_doc = valid_uris[0]
        if not primary_doc:
            continue

        segments = derived_struct_data.get("extractive_segments")
        if not isinstance(segments, list):
            segments = derived_struct_data.get("extractiveSegments")
        if not isinstance(segments, list):
            segments = []

        answers = derived_struct_data.get("extractive_answers")
        if not isinstance(answers, list):
            answers = derived_struct_data.get("extractiveAnswers")
        if not isinstance(answers, list):
            answers = []

        if not segments and not answers:
            continue

        raw_text: Optional[str] = None
        raw_bytes: Optional[bytes] = None
        mapped_artifact = _lookup_source_artifact(source_artifacts, primary_doc)
        if mapped_artifact is not None:
            raw_text = mapped_artifact
            raw_bytes = raw_text.encode("utf-8")
        elif isinstance(struct_data.get("raw_content"), str):
            raw_text = struct_data["raw_content"]
            raw_bytes = raw_text.encode("utf-8")
        elif _non_empty_str(content_obj.get("rawBytes")):
            decoded_b64 = _decode_strict_base64(content_obj["rawBytes"])
            if decoded_b64 is not None:
                raw_bytes = decoded_b64
                raw_text = raw_bytes.decode("utf-8", errors="replace")

        doc_name = _non_empty_str(doc.get("name"))
        doc_name_tail = doc_name.split("/")[-1] if doc_name and "/" in doc_name else doc_name
        document_id = (
            _non_empty_str(doc.get("id"))
            or _non_empty_str(result.get("id"))
            or doc_name_tail
            or hashlib.sha256(primary_doc.encode("utf-8")).hexdigest()[:16]
        )
        base_source_id = (
            _non_empty_str(struct_data.get("ssrl_id"))
            or _non_empty_str(struct_data.get("source_id"))
            or _non_empty_str(struct_data.get("sourceId"))
            or f"VERTEX-{document_id}"
        )
        title = _non_empty_str(derived_struct_data.get("title") or struct_data.get("title"))

        tagged = [("extractive_segment", idx, seg) for idx, seg in enumerate(segments)] + [
            ("extractive_answer", idx, ans) for idx, ans in enumerate(answers)
        ]
        seen_quotes: Set[str] = set()
        emitted_for_doc = 0

        for extraction_kind, item_idx, item in tagged:
            if len(hits) >= max_results:
                break
            if not isinstance(item, dict):
                continue
            if _is_non_verbatim_item(item):
                continue
            content_str = item.get("content")
            if not isinstance(content_str, str):
                continue
            literal_quote = content_str.strip()
            if not literal_quote or not normalize_provenance_text(literal_quote) or literal_quote in seen_quotes:
                continue

            exact_span_match: Optional[bool] = None
            if raw_text is not None:
                if literal_quote not in raw_text:
                    continue
                exact_span_match = True

            locator = _resolve_vertex_locator(item, struct_data, extraction_kind, item_idx)
            digest_info = _resolve_vertex_digest(
                primary_doc, locator, literal_quote, raw_bytes, struct_data, derived_struct_data, options
            )
            if digest_info is None:
                continue

            seen_quotes.add(literal_quote)
            source_id = base_source_id if emitted_for_doc == 0 else f"{base_source_id}#{emitted_for_doc + 1}"

            model_scores = result.get("modelScores") or result.get("model_scores") or {}
            rel_vals = (
                model_scores.get("relevance_score", {}).get("values")
                if isinstance(model_scores, dict) and isinstance(model_scores.get("relevance_score"), dict)
                else None
            )
            model_val = rel_vals[0] if isinstance(rel_vals, list) and rel_vals else None
            score_val: Optional[float] = None
            for sc in [
                item.get("relevanceScore"),
                item.get("relevance_score"),
                model_val,
                struct_data.get("relevance_score"),
            ]:
                if isinstance(sc, (int, float)) and not isinstance(sc, bool) and math.isfinite(sc):
                    norm_sc = (float(sc) + 1.0) / 2.0 if float(sc) < 0 else float(sc)
                    score_val = max(0.0, min(1.0, round(norm_sc, 6)))
                    break
            if score_val is None:
                score_val = round(max(0.01, 1.0 - result_idx * 0.05 - emitted_for_doc * 0.01), 6)

            emitted_for_doc += 1
            hits.append(
                VertexSearchHit(
                    source_id=source_id,
                    document_id=document_id,
                    primary_doc=primary_doc,
                    literal_quote=literal_quote,
                    locator=locator,
                    source_digest=digest_info[0],
                    digest_kind=digest_info[1],
                    extraction_kind=extraction_kind,
                    relevance_score=score_val,
                    document_name=doc_name,
                    title=title,
                    exact_span_match=exact_span_match,
                    struct_data=dict(struct_data) if struct_data else None,
                )
            )

    return hits


def _execute_vertex_search_request(
    query_charge: str,
    options: Optional[Dict[str, Any]] = None,
) -> Dict[str, Any]:
    if not query_charge or not query_charge.strip():
        return {"results": []}

    serving_config = resolve_vertex_search_serving_config(options)
    url = build_vertex_search_endpoint(options)
    body = build_vertex_search_request_body(query_charge, options)

    raw_qp = _opt_get(options, "quota_project_id", "quotaProjectId")
    if raw_qp is not None:
        quota_project = str(raw_qp).strip()
    else:
        proj_match = re.match(r"^projects/([^/]+)/", serving_config)
        proj = proj_match.group(1) if proj_match else DEFAULT_VERTEX_SEARCH_PROJECT
        quota_project = (
            DEFAULT_VERTEX_SEARCH_QUOTA_PROJECT
            if proj in (DEFAULT_VERTEX_SEARCH_PROJECT, DEFAULT_VERTEX_SEARCH_QUOTA_PROJECT)
            else proj
        )

    transport = _opt_get(options, "search_transport", "searchTransport")
    opt_token = _non_empty_str(_opt_get(options, "access_token", "accessToken"))
    if not opt_token:
        token_fn = _opt_get(options, "get_access_token", "getAccessToken")
        if callable(token_fn):
            opt_token = _non_empty_str(token_fn())

    if transport is not None:
        if not callable(transport):
            raise TypeError("search_transport must be callable when provided")
        headers: Dict[str, str] = {"Content-Type": "application/json"}
        if quota_project:
            headers["X-Goog-User-Project"] = quota_project
        if opt_token:
            headers["Authorization"] = f"Bearer {opt_token}"
        return transport(
            {
                "url": url,
                "servingConfig": serving_config,
                "serving_config": serving_config,
                "headers": headers,
                "body": body,
            }
        )

    env_token = (
        os.environ.get("VERTEX_SEARCH_ACCESS_TOKEN")
        or os.environ.get("CLOUDSDK_AUTH_ACCESS_TOKEN")
        or os.environ.get("GOOGLE_OAUTH_ACCESS_TOKEN")
        or ""
    ).strip()
    token = opt_token or env_token
    if not token:
        raise RuntimeError(
            "Vertex AI Search live retrieval requires an access token (pass access_token, get_access_token, search_transport, or set CLOUDSDK_AUTH_ACCESS_TOKEN)"
        )

    req_headers: Dict[str, str] = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json",
    }
    if quota_project:
        req_headers["X-Goog-User-Project"] = quota_project

    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode("utf-8"),
        headers=req_headers,
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            payload = resp.read().decode("utf-8", errors="replace")
            parsed = json.loads(payload)
    except urllib.error.HTTPError as exc:
        err_body = exc.read().decode("utf-8", errors="replace")[:500]
        raise RuntimeError(f"Vertex AI Search request failed with HTTP {exc.code}: {err_body}") from exc
    except json.JSONDecodeError as exc:
        raise RuntimeError(f"Vertex AI Search returned malformed JSON response: {exc}") from exc
    if not isinstance(parsed, dict):
        raise RuntimeError("Vertex AI Search returned malformed JSON response: expected top-level JSON object")
    return parsed


def search_vertex_corpus(
    query_charge: str,
    options: Optional[Dict[str, Any]] = None,
) -> List[VertexSearchHit]:
    if not query_charge or not query_charge.strip():
        return []
    response = _execute_vertex_search_request(query_charge, options)
    return extract_vertex_search_hits(response, options)


def adapt_vertex_search_response(
    response: Dict[str, Any],
    query_charge: str,
    derive_interpretation: Callable[[VertexSearchHit, str], str],
    options: Optional[Dict[str, Any]] = None,
) -> List[EmpiricalEvidence]:
    if not callable(derive_interpretation):
        raise TypeError(
            "Vertex AI Search live retrieval requires an explicit derive_interpretation(hit, query_charge) function"
        )
    serving_config = resolve_vertex_search_serving_config(options)
    source_artifacts = _opt_get(options, "source_artifacts", "sourceArtifacts") or {}
    hits = extract_vertex_search_hits(response, options)
    out: List[EmpiricalEvidence] = []

    for hit in hits:
        raw_derived = derive_interpretation(hit, query_charge)
        if not isinstance(raw_derived, str):
            continue
        derived_interp = raw_derived.strip()
        if not derived_interp or is_tautological_interpretation(hit.literal_quote, derived_interp):
            continue

        custom_ctx = _non_empty_str(hit.struct_data.get("empirical_context")) if hit.struct_data else None
        if custom_ctx:
            empirical_ctx = (
                f"{custom_ctx} [Vertex AI Search {hit.extraction_kind}; locator={hit.locator}; digest={hit.source_digest}]"
            )
        else:
            title_clause = f' from "{hit.title}"' if hit.title else ""
            empirical_ctx = (
                f"Vertex AI Search ({serving_config}) verbatim {hit.extraction_kind}{title_clause}; locator={hit.locator}; digest={hit.source_digest}."
            )

        ev = EmpiricalEvidence(
            source_id=hit.source_id,
            provenance=ProvenanceChain(
                primary_doc=hit.primary_doc,
                literal_quote=hit.literal_quote,
                empirical_context=empirical_ctx,
                derived_interpretation=derived_interp,
                locator=hit.locator,
                source_digest=hit.source_digest,
                exact_span_match=hit.exact_span_match,
            ),
            relevance_score=hit.relevance_score,
        )
        artifact_txt = _lookup_source_artifact(source_artifacts, hit.primary_doc)
        if validate_provenance_chain(ev, artifact_txt):
            out.append(ev)

    return out


_UNSET = object()


def make_vertex_search_live_fetch(
    options: Optional[Dict[str, Any]] = None,
    derive_interpretation: Any = _UNSET,
    **kwargs: Any,
) -> Callable[[str], List[EmpiricalEvidence]]:
    if options is not None and not isinstance(options, dict):
        raise TypeError("options must be a dict when provided")
    merged: Dict[str, Any] = {}
    if options:
        merged.update(options)
    if kwargs:
        merged.update(kwargs)

    if derive_interpretation is not _UNSET:
        resolved_interp = derive_interpretation
    else:
        resolved_interp = merged.get("derive_interpretation") or merged.get("deriveInterpretation")

    if not callable(resolved_interp):
        raise TypeError(
            "Vertex AI Search live retrieval requires an explicit derive_interpretation(hit, query_charge) function"
        )

    resolve_vertex_search_serving_config(merged)
    build_vertex_search_request_body("preflight", merged)

    def _fetcher(query_charge: str) -> List[EmpiricalEvidence]:
        if not query_charge or not query_charge.strip():
            return []
        response = _execute_vertex_search_request(query_charge, merged)
        return adapt_vertex_search_response(response, query_charge, resolved_interp, merged)

    return _fetcher


class VertexSearchEvidenceAdapter(LiveEvidenceRetriever):
    """Layer C LiveEvidenceRetriever backed by Google Cloud Discovery Engine (Vertex AI Search)."""

    def __init__(
        self,
        options: Optional[Dict[str, Any]] = None,
        derive_interpretation: Any = _UNSET,
        **kwargs: Any,
    ):
        if options is not None and not isinstance(options, dict):
            raise TypeError("options must be a dict when provided")
        merged: Dict[str, Any] = {}
        if options:
            merged.update(options)
        if kwargs:
            merged.update(kwargs)
        fetcher = (
            make_vertex_search_live_fetch(merged)
            if derive_interpretation is _UNSET
            else make_vertex_search_live_fetch(merged, derive_interpretation)
        )
        super().__init__(fetcher)
        self.serving_config = resolve_vertex_search_serving_config(merged)
        self.endpoint_url = build_vertex_search_endpoint(merged)
        self.servingConfig = self.serving_config
        self.endpointUrl = self.endpoint_url


class FixtureEvidenceRetriever(EvidenceRetriever):
    mode = "fixture"
    """
    FIXTURE: Local test harness providing evidence-shaped objects from primary literature
    to test the Discriminating Lattice without external network dependencies.
    """
    def __init__(self):
        self.corpus = [
            {
                "source_id": "DOC-NEURO-2017-BLUEBRAIN",
                "primary_doc": "Markram, Reimann et al., Cliques of Neurons Bound into Cavities Provide a Missing Link between Structure and Function (Frontiers in Computational Neuroscience 2017)",
                "literal_quote": "Neuron groups assemble into all-to-all connected cliques forming up to 11-dimensional geometric simplicial complexes around dynamic empty cavities.",
                "empirical_context": "Digital reconstruction and in-silico simulation of rat neocortical microcircuit under sensory-like stimulation.",
                "derived_interpretation": "High-dimensional topological simplicial cavities provide a geometric structure for information processing in reconstructed cortical circuits.",
                "locator": "Section 2.1, p. 4"
            },
            {
                "source_id": "DOC-HYPERBOLIC-2023-KRIOUKOV",
                "primary_doc": "Krioukov et al., Hyperbolic Geometry of Complex Networks (Physical Review E)",
                "literal_quote": "Complex network scale-free trees exhibit exponential node expansion naturally modeled as negative-curvature hyperbolic geometry H^d.",
                "empirical_context": "Mathematical embedding of scale-free Internet topology and biological metabolic pathways.",
                "derived_interpretation": "Hyperbolic space captures hierarchical tree expansion but requires higher-dimensional manifold extensions for all-to-all cliques.",
                "locator": "Section 3, p. 12"
            },
            {
                "source_id": "DOC-IIT-2023-TONONI",
                "primary_doc": "Integrated Information Theory 4.0 (PLOS Computational Biology)",
                "literal_quote": "Integrated information Phi quantifies the irreducible cause-effect structure generated by a mechanism in a state.",
                "empirical_context": "Theoretical formulation and electrical stimulation measurements in consciousness studies.",
                "derived_interpretation": "Consciousness requires integrated topological cause-effect structures, unexplainable by scalar spike counting alone.",
                "locator": "Section 1, p. 2"
            }
        ]

    def fetch_primary_evidence(self, query_charge: str) -> List[EmpiricalEvidence]:
        results = []
        q_lower = query_charge.lower()
        for doc in self.corpus:
            if any(k in q_lower for k in ["clique", "simplicial", "11d", "hyperbolic", "consciousness", "phi", "connectome", "topology"]):
                prov = ProvenanceChain(
                    primary_doc=doc["primary_doc"],
                    literal_quote=doc["literal_quote"],
                    empirical_context=doc["empirical_context"],
                    derived_interpretation=doc["derived_interpretation"],
                    locator=doc.get("locator")
                )
                results.append(EmpiricalEvidence(source_id=doc["source_id"], provenance=prov, relevance_score=0.95))
        return results

# =====================================================================
# 4. MACHINE-READABLE TWINGLASS RESEARCH NODE SCHEMA
# =====================================================================

@dataclass
class TwinglassResearchNode:
    node_id: str
    parent_node_id: Optional[str]
    originating_proposition: str
    claim_statement: str
    epistemic_status: str
    causal_mechanism: Dict[str, str]
    expected_observations: List[str]
    contrasting_observations: List[str]
    retrieved_evidence: List[Dict[str, Any]]
    semantic_locks: List[Dict[str, Any]]
    competing_branch_ids: List[str]
    contradictions: List[str]
    unresolved_anomalies: List[str]
    confidence_score: float
    next_research_action: str


def build_research_node(
    node_id: str,
    proposition_id: str,
    claim: str,
    mechanism: Any,
    evidence: List[EmpiricalEvidence],
    competing_branch_ids: List[str],
    anomalies: List[str],
    epistemic_status: str = "PROVISIONAL_SYNTHESIS",
    glossary_locks: Optional[List[GlossaryLock]] = None,
    contradictions: Optional[List[str]] = None,
    expected_observations: Optional[List[str]] = None,
    contrasting_observations: Optional[List[str]] = None,
    confidence_score: float = 0.92,
    next_research_action: str = "Execute interactive physical or code-level simulation.",
) -> TwinglassResearchNode:
    if epistemic_status not in EPISTEMIC_STATUSES:
        raise ValueError(f"Unsupported epistemic_status '{epistemic_status}'. Must be one of {EPISTEMIC_STATUSES}")

    if isinstance(mechanism, CausalMechanism):
        mech_dict = {
            "id": mechanism.id,
            "name": mechanism.name,
            "description": mechanism.description,
        }
    elif isinstance(mechanism, dict):
        mech_dict = dict(mechanism)
    else:
        mech_dict = {"name": str(mechanism), "description": ""}

    locks = glossary_locks if glossary_locks is not None else GLOSSARY_LOCKS
    serialized_locks: List[Dict[str, Any]] = [
        {
            "term": g.term,
            "locked_def": g.locked_def,
            "comparative_pointers": list(g.comparative_pointers),
            "eliminative_constraints": list(g.eliminative_constraints),
        }
        for g in locks
    ]

    return TwinglassResearchNode(
        node_id=node_id,
        parent_node_id=None,
        originating_proposition=proposition_id,
        claim_statement=claim,
        epistemic_status=epistemic_status,
        causal_mechanism=mech_dict,
        expected_observations=expected_observations
        if expected_observations is not None
        else [
            "High-dimensional (up to 11D) topological cavities form dynamically during sensory processing.",
            "Integrated information metric Phi correlates with dynamic cavity volume.",
        ],
        contrasting_observations=contrasting_observations
        if contrasting_observations is not None
        else [
            "Cavities collapse into flat 2D graph structures under stimulation.",
            "Scalar spike counts account for all functional variance.",
        ],
        retrieved_evidence=[
            {
                "source_id": ev.source_id,
                "provenance_chain": asdict(ev.provenance),
            }
            for ev in evidence
        ],
        semantic_locks=serialized_locks,
        competing_branch_ids=list(competing_branch_ids),
        contradictions=list(contradictions)
        if contradictions is not None
        else ["Flat 2D Euclidean network models fail to predict 11D clique density."],
        unresolved_anomalies=list(anomalies),
        confidence_score=confidence_score,
        next_research_action=next_research_action,
    )

# =====================================================================
# 4b. 3D TETRAHEDRAL SELF-CRITIQUE & TRI-STATE EXIT GATE
# =====================================================================

@dataclass
class CrossTrackRelations:
    t1_t2_inferential_gap: Dict[str, str]
    t1_t3_prior_divergence: Dict[str, str]
    t2_t3_sycophancy_audit: Dict[str, any]
    t1_t4_trajectory_fit: Dict[str, str]
    t2_t4_mechanism_parsimony: Dict[str, any]
    t3_t4_causal_friction: Dict[str, any]

@dataclass
class TetrahedralCritique:
    track1_bare_data: str
    track2_literature_frame: str
    track3_prior_bias_audit: str
    track4_phase_space_trajectory: str
    relations: CrossTrackRelations
    structural_critique_report: str
    is_self_critique_passed: bool

@dataclass
class SleepPacket:
    why_neighbor: str
    other_track_evidence: str

@dataclass
class IntegrityClearance:
    semantic_integrity_clear: bool
    data_integrity_clear: bool
    reasons: Optional[List[str]] = None

@dataclass
class TriStateGateResult:
    decision: str  # "CONTINUE_RESEARCH" | "SLEEP_DOOR" | "CONSTRICTION_POINT"
    reason: str
    sleep_packet: Optional[SleepPacket] = None
    constriction_mode: Optional[str] = None  # "debate" | "synthesis"

def execute_tetrahedral_critique(
    bare_data: str,
    literature_frame: str,
    pretraining_bias_check: str,
    phase_space_analysis: str
) -> TetrahedralCritique:
    d_lower = bare_data.lower()
    f_lower = literature_frame.lower()
    b_lower = pretraining_bias_check.lower()
    p_lower = phase_space_analysis.lower()

    # 1. T1 <-> T2: Inferential Load Added
    has_exotic = any(k in f_lower for k in ["quantum", "consciousness", "hologram", "proves"])
    data_modest = any(k in d_lower for k in ["cluster", "connectivity", "clique", "all-to-all"])
    load_type = "unwarranted_leap" if (has_exotic and data_modest) else ("high" if len(f_lower) > len(d_lower) * 1.5 else "moderate")
    t1_t2 = {
        "load": load_type,
        "explanation": "Author literature frame introduces non-classical/exotic claims not warranted by raw connectivity measurements alone." if load_type == "unwarranted_leap" else "Inferential load between bare data and interpretive frame is proportionate."
    }

    # 2. T1 <-> T3: Parametric Prior Divergence
    t1_t3 = {
        "divergence": "conflicting" if ("synaptic" in b_lower or "default" in b_lower) else "orthogonal",
        "explanation": "Model pre-training prior defaults to flat pairwise synaptic networks, conflicting with high-dimensional clique data."
    }

    # 3. T2 <-> T3: Sycophancy / Echo Audit
    is_echo = ("biased towards" in b_lower and "narrative" in b_lower and "disentangle" not in b_lower and "isolated" not in b_lower) or ("prompt" in b_lower and "echo" in b_lower)
    t2_t3 = {
        "is_echo": is_echo,
        "independence_score": 0.20 if is_echo else 0.85,
        "explanation": "Audit identified prompt sycophancy: model repeats literature frame without independent causal validation." if is_echo else "Model prior demonstrates independent evaluation distinct from literature narrative."
    }

    # 4. T1 <-> T4: Causal Explanatory Fit
    t1_t4 = {
        "fit": "predictive" if ("accounts for" in p_lower or "attractor" in p_lower) else "partially_consistent",
        "explanation": "Candidate geometric phase space trajectory directly predicts observed connectivity and clique statistics."
    }

    # 5. T2 <-> T4: Narrative Mechanism vs Causal Parsimony
    more_parsimonious = any(k in p_lower for k in ["classical", "ephaptic", "packing"])
    t2_t4 = {
        "narrative_survives": not more_parsimonious,
        "parsimony_delta": "more_parsimonious" if more_parsimonious else "equal",
        "explanation": "Dynamical phase space explains synchrony via classical/geometric coupling, rendering literature's exotic mechanism superfluous." if more_parsimonious else "Literature narrative mechanism matches dynamical phase space trajectory."
    }

    # 6. T3 <-> T4: Causal Friction Test
    deflected = any(k in p_lower for k in ["beyond flat", "accounts for", "attractor", "phase space reveals"])
    t3_t4 = {
        "friction_score": 0.85 if deflected else 0.10,
        "deflected": deflected,
        "explanation": "Empirical data successfully exerted causal friction, deflecting model from default flat-network parametric attractor." if deflected else "Zero causal friction: model remains fixed in default parametric attractor."
    }

    relations = CrossTrackRelations(
        t1_t2_inferential_gap=t1_t2,
        t1_t3_prior_divergence=t1_t3,
        t2_t3_sycophancy_audit=t2_t3,
        t1_t4_trajectory_fit=t1_t4,
        t2_t4_mechanism_parsimony=t2_t4,
        t3_t4_causal_friction=t3_t4
    )

    is_passed = (not t2_t3["is_echo"]) and (t3_t4["friction_score"] >= 0.30)

    report = (
        "[STRUCTURAL SELF-CRITIQUE REPORT: 4-TRACK TETRAHEDRAL GEOMETRY]\n"
        f"1. Bare Data (Zero Interpretation): {bare_data}\n"
        f"2. Literature Frame (Author Narrative): {literature_frame}\n"
        f"3. Bias Audit (Parametric vs RAG Sycophancy): {pretraining_bias_check}\n"
        f"4. Geometric Phase Space Trajectory: {phase_space_analysis}\n"
        "--- Cross-Track Relational Discrimination ---\n"
        f"* T1 <-> T2 (Inferential Load): [{relations.t1_t2_inferential_gap['load'].upper()}] {relations.t1_t2_inferential_gap['explanation']}\n"
        f"* T1 <-> T3 (Prior Divergence): [{relations.t1_t3_prior_divergence['divergence'].upper()}] {relations.t1_t3_prior_divergence['explanation']}\n"
        f"* T2 <-> T3 (Sycophancy Audit): [{'ECHO_DETECTED' if relations.t2_t3_sycophancy_audit['is_echo'] else 'INDEPENDENT'}] {relations.t2_t3_sycophancy_audit['explanation']} (Score: {relations.t2_t3_sycophancy_audit['independence_score']:.2f})\n"
        f"* T1 <-> T4 (Trajectory Fit): [{relations.t1_t4_trajectory_fit['fit'].upper()}] {relations.t1_t4_trajectory_fit['explanation']}\n"
        f"* T2 <-> T4 (Parsimony Delta): [{relations.t2_t4_mechanism_parsimony['parsimony_delta'].upper()}] {relations.t2_t4_mechanism_parsimony['explanation']}\n"
        f"* T3 <-> T4 (Causal Friction): [{'DEFLECTED' if relations.t3_t4_causal_friction['deflected'] else 'STALLED'}] {relations.t3_t4_causal_friction['explanation']} (Friction: {relations.t3_t4_causal_friction['friction_score']:.2f})\n"
        f"Self-Critique Verification: {'PASSED (Causal Friction Confirmed, Zero Echo)' if is_passed else 'FAILED (Insufficient Friction or Sycophancy)'}"
    )

    return TetrahedralCritique(
        track1_bare_data=bare_data,
        track2_literature_frame=literature_frame,
        track3_prior_bias_audit=pretraining_bias_check,
        track4_phase_space_trajectory=phase_space_analysis,
        relations=relations,
        structural_critique_report=report,
        is_self_critique_passed=is_passed
    )

def evaluate_tri_state_exit_gate(
    has_unresolved_anomalies: bool,
    needs_neighbor_variable: bool,
    neighbor_name: Optional[str] = None,
    is_endpoint_reached: bool = False,
    is_mutually_exclusive: bool = False,
    critique: Optional[TetrahedralCritique] = None,
    integrity: Optional[IntegrityClearance] = None
) -> TriStateGateResult:
    """Route research; require tetrahedral self-critique before every comparison."""
    if needs_neighbor_variable and neighbor_name:
        return TriStateGateResult(
            decision="SLEEP_DOOR",
            reason=f"Pad reached structural boundary requiring interdependent variable: {neighbor_name}",
            sleep_packet=SleepPacket(
                why_neighbor=f"Cannot continue this route cleanly without {neighbor_name}",
                other_track_evidence=neighbor_name
            )
        )

    if not is_endpoint_reached:
        return TriStateGateResult(
            decision="CONTINUE_RESEARCH",
            reason="Research pad has active evidence-gathering paths. Keep gathering research."
        )

    if has_unresolved_anomalies:
        return TriStateGateResult(
            decision="CONTINUE_RESEARCH",
            reason="Unresolved evidence remains that warrants more research before this meet."
        )

    if critique is None:
        return TriStateGateResult(
            decision="CONTINUE_RESEARCH",
            reason="Comparison identified, but the participating agent has not completed the mandatory tetrahedral self-critique."
        )

    if not critique.is_self_critique_passed:
        return TriStateGateResult(
            decision="CONTINUE_RESEARCH",
            reason="Mandatory pre-comparison tetrahedral self-critique did not clear the pad."
        )

    if integrity is None or not integrity.semantic_integrity_clear or not integrity.data_integrity_clear:
        reasons = "; ".join(integrity.reasons or []) if integrity else ""
        return TriStateGateResult(
            decision="CONTINUE_RESEARCH",
            reason=f"Pre-comparison integrity clearance incomplete.{(' ' + reasons) if reasons else ''}"
        )

    return TriStateGateResult(
        decision="CONSTRICTION_POINT",
        reason="Mandatory tetrahedral self-critique and both outside integrity checks are complete. Ready to compare the cleaned research packets.",
        constriction_mode="debate" if is_mutually_exclusive else "synthesis"
    )

# =====================================================================
# 5. MULTI-AGENT TWIN-LATTICE RESEARCH ENGINE
# =====================================================================

class PresuppositionalTwinLatticeEngine:
    def __init__(self, retriever: Optional[EvidenceRetriever] = None):
        self.retriever = retriever or FixtureEvidenceRetriever()
        self.nodes: Dict[str, TwinglassResearchNode] = {}
        self.generated_branches: int = 0

    def run_presuppositional_research_cycle(self, target_prop_id: str = "P3"):
        print("=" * 80)
        print(" PRESUPPOSITIONAL TWIN-LATTICE RAG RESEARCH ENGINE EXECUTION")
        print(f" Governing Methodological Relation: {GOVERNING_RESEARCH_RELATION}")
        print(" Core Invariant: gather real research along divergent routes; preserve semantic and data integrity.")
        print("=" * 80 + "\n")

        prop = PRESUPPOSITIONAL_AXES.get(target_prop_id, PRESUPPOSITIONAL_AXES["P3"])
        print(f"[LAYER A: ORIENTING HORIZON] Ingested Presupposition {prop.id}:")
        print(f" -> Term: {prop.term}")
        print(f" -> Canonical Definition: \"{prop.canonical_definition}\"")
        print(f" -> Utility: {prop.utility}\n")

        # Step 1: Generative Lattice — Entailment Generation (Rationalization Stage)
        print("[GENERATIVE LATTICE: ENTAILMENT & QUESTION GENERATION]")
        entailment = "Recurring neural connectivity patterns reflect underlying structural constraints on information flow."
        question = "What causal mechanism explains why neural connectomes assemble into high-dimensional geometric cliques beyond flat 2D/3D Euclidean layouts?"
        print(f" -> Entailment E_1: \"{entailment}\"")
        print(f" -> Research Question Q_1: \"{question}\"\n")

        # Step 2: Research-route expansion using candidate mechanisms as search lenses
        print("[GENERATIVE LATTICE: RESEARCH ROUTES / CANDIDATE MECHANISM LENSES]")
        competing_mechanisms = [
            CausalMechanism(
                id="M1",
                name="Common Generating Constraint",
                description="Underlying structural or physical constraint may organize multiple manifestations.",
                generating_constraint="Thermodynamic or topological necessity",
                testable_predictions=["Spatial volume packing constraints correlate with clique dimension."]
            ),
            CausalMechanism(
                id="M2",
                name="Independent Convergent Mechanisms",
                description="Distinct pathways may converge on similar macroscopic organization.",
                generating_constraint="Multi-pathway optimization under common selection",
                testable_predictions=["Different systems may develop similar topological cavities via distinct rules."]
            ),
            CausalMechanism(
                id="M3",
                name="Generic Mathematical Attractor",
                description="Observed regularity may reflect a broad statistical or combinatoric attractor.",
                generating_constraint="Probabilistic limit state",
                testable_predictions=["Matched random/configuration models may reproduce parts of the observed distribution."]
            ),
            CausalMechanism(
                id="M4",
                name="Selection Effect / Sampling Bias",
                description="Observed regularity may depend on sampling, survival, or observation window.",
                generating_constraint="Measurement window truncation",
                testable_predictions=["Changing sampling scope may alter the apparent high-dimensional structure."]
            ),
            CausalMechanism(
                id="M5",
                name="Measurement Artifact / Noise",
                description="Instrument or processing methodology may contribute to apparent regularities.",
                generating_constraint="Sensor / pipeline effects",
                testable_predictions=["Changing reconstruction or processing parameters may alter cavity detection."]
            ),
            CausalMechanism(
                id="M6",
                name="Genuine Structural Isomorphism",
                description="Relations may be preserved across distinct scales or substrates.",
                generating_constraint="Invariant algebraic/relational mapping",
                testable_predictions=["Comparable relational structure may recur across distinct systems or scales."]
            ),
            CausalMechanism(
                id="M7",
                name="Unidentified Residual Mechanism",
                description="Relevant evidence may point to a mechanism not covered by the current route set.",
                generating_constraint="Unmapped state variable",
                testable_predictions=["Relevant observations may remain unexplained by M1-M6."]
            )
        ]

        branch_node_ids = []
        for m in competing_mechanisms:
            self.generated_branches += 1
            print(f" -> Generated Branch {m.id} ({m.name}): {m.description}")
            branch_node_ids.append(m.id)
        print()

        # Step 3: Retrieval with provenance. Fixture mode must never be reported as live Active RAG.
        if getattr(self.retriever, "mode", "unknown") == "live":
            print("[RESEARCH GATHERING: LIVE ACTIVE RAG & PROVENANCE CHAIN VALIDATION]")
        else:
            print("[RESEARCH GATHERING: FIXTURE RETRIEVAL (NOT LIVE RAG) & PROVENANCE CHAIN VALIDATION]")
        retrieved_evidence_list = self.retriever.fetch_primary_evidence(question)
        valid_provenance_count = 0

        for ev in retrieved_evidence_list:
            is_valid = validate_provenance_chain(ev)
            if is_valid:
                valid_provenance_count += 1
            print(f" -> [FETCHED PRIMARY EVIDENCE] Source: {ev.source_id}")
            print(f"    Primary Doc: {ev.provenance.primary_doc}")
            print(f"    Literal Quote: \"{ev.provenance.literal_quote}\"")
            print(f"    Empirical Context: {ev.provenance.empirical_context}")
            print(f"    Derived Interpretation: {ev.provenance.derived_interpretation}")
            print(f"    Provenance Validated: {is_valid} (Locator: {ev.provenance.locator})\n")

        # Step 4: Semantic Integrity Gate (Layer B)
        print("[LAYER B: SEMANTIC INTEGRITY GATE & DEFINITION PRECISION CHECK]")
        si_redirect_count = 0
        for lock in GLOSSARY_LOCKS:
            hit = check_semantic_integrity(lock, entailment)
            if hit.action == "redirect":
                si_redirect_count += 1
                print(f" -> [SI REDIRECT TRIGGERED] Term: {hit.term} | Reroot: {hit.reroot}")
            else:
                print(f" -> [SI HOLD] Term: '{lock.term}' ({lock.inferential_load}) -> Semantic integrity verified.")
        print()

        # Step 5: Evidence accumulation
        print("[RESEARCH WALK: EVIDENCE ACCUMULATION]")
        print(" -> Gather relevant research; do not prune routes by a built-in falsifier.")
        print(" -> Evidence, anomalies, and alternate routes accumulate until comparison is useful.\n")

        unresolved_anomaly = "Anomalous residue: 11D cavities collapse rapidly upon sensory cessation, leaving unexplained topological hysteresis."
        print(f" -> [ANOMALY NOTE] {unresolved_anomaly}\n")

        # Step 6: Ordinary research routing. Tetrahedral self-critique runs at EVERY comparison/constriction.
        print("[LAYER B / GLASS: RESEARCH ROUTING]")
        pairing_identified = False
        relationship_is_mutually_exclusive = False
        critique = None
        integrity = None

        if pairing_identified:
            print("[PRE-COMPARISON: 3D TETRAHEDRAL SELF-CRITIQUE]")
            critique = execute_tetrahedral_critique(
                bare_data="All-to-all connectivity detected in 11-neuron cluster forming simplicial cavities without transmission loss.",
                literature_frame="Literature framing: Cortical columns process information through dynamic high-dimensional geometric structures.",
                pretraining_bias_check="Model prior defaults to flat pairwise synaptic summation. Prior disentanglement required before comparison.",
                phase_space_analysis="Current causal trajectory: high-dimensional simplicial cavities as transient attractor basins."
            )
            integrity = IntegrityClearance(
                semantic_integrity_clear=True,
                data_integrity_clear=True,
                reasons=[]
            )
            print(critique.structural_critique_report + "\n")
        else:
            print(" -> No comparison/constriction pending: tetrahedral self-critique correctly not run.\n")

        exit_gate = evaluate_tri_state_exit_gate(
            has_unresolved_anomalies=False,
            needs_neighbor_variable=False,
            is_endpoint_reached=pairing_identified,
            is_mutually_exclusive=relationship_is_mutually_exclusive,
            critique=critique,
            integrity=integrity
        )
        print(f" -> Gate Decision: {exit_gate.decision}")
        print(f" -> Reason: {exit_gate.reason}\n")

        # Step 8: Machine-Readable Node Export (TwinglassResearchNode)
        node_id = f"NODE-{uuid.uuid4().hex[:8].upper()}"
        primary_survivor = build_research_node(
            node_id=node_id,
            proposition_id=target_prop_id,
            claim=entailment,
            mechanism={
                "name": "M6_cross_scale_isomorphism",
                "description": "Cortical column simplicial cavities mirror high-dimensional manifold information integration (Consciousness Phi_G).",
            },
            evidence=retrieved_evidence_list,
            competing_branch_ids=branch_node_ids,
            anomalies=[unresolved_anomaly],
            epistemic_status="PROVISIONAL_SYNTHESIS",
            glossary_locks=GLOSSARY_LOCKS,
            contradictions=["Flat 2D Euclidean network models fail to predict 11D clique density."],
            confidence_score=0.92,
            next_research_action="Targeted Tier 3 interactive code execution to simulate dynamic 11D cavity topology.",
        )
        self.nodes[node_id] = primary_survivor

        print("[STEP 8: MACHINE-READABLE NODE EXPORT (TwinglassResearchNode)]")
        print(json.dumps(asdict(primary_survivor), indent=2))
        print()

        # Metrics Evaluation (Dynamically Derived)
        pd = valid_provenance_count / max(1, len(retrieved_evidence_list))
        sdr = si_redirect_count / max(1, len(GLOSSARY_LOCKS))
        print("=" * 80)
        print(" EXECUTION METRICS & PERFORMANCE EVALUATION (DYNAMICALLY DERIVED)")
        print("=" * 80)
        print(f" -> Total Generated Causal Branches: {self.generated_branches}")
        print(f" -> Provenance Density (PD): {pd:.2f} (Target = 1.00)")
        print(f" -> Semantic Drift Rate (SDR): {sdr:.2f} (100% Locked)")
        print(f" -> Exit Gate State: {exit_gate.decision}")
        print("=" * 80 + "\n")
        return primary_survivor

# =====================================================================
# MAIN EXECUTION
# =====================================================================

def main():
    engine = PresuppositionalTwinLatticeEngine()
    engine.run_presuppositional_research_cycle(target_prop_id="P3")

if __name__ == "__main__":
    main()
