/**
 * LCD lens: look at implication-closed function sets `cl(collection) cap cl(demand)`.
 * Guard uses three laws on functions only. Skip if no data.
 * Kept strictly separate from dimensional `unit-join` to preserve the two-object monitor cap.
 */

import {
  bipolarClosure,
  indicesFromMask,
  maskFromIndices,
  type HornRule,
} from "./fca-galois-lattice.ts";

export type Fn = {
  id: string;
  does: string;
  /** Optional entailed function IDs (`this.id => targetId`). */
  implies?: readonly string[];
};

export type FnImplicationRule = {
  /** All antecedent function IDs required in `collection` / `demand` to entail `consequent`. */
  antecedents: readonly string[];
  consequent: Fn;
};

export type SourceFns = {
  id: string;
  collection: Fn[];
  claimed: Fn[];
};

export type Demand = {
  charge: string;
  need: Fn[];
};

export type LcdLensVerdict = {
  meet: Fn[];
  onlyTheirs: Fn[];
  onlyOurs: Fn[];
  claimedNotHeld: Fn[];
  closedCollection: Fn[];
  closedDemand: Fn[];
  exclusive: boolean;
  handToSteelman: boolean;
  reroot: string;
};

export const FN = {
  snapshot: { id: "weight-geometry-snapshot", does: "Dump SVD / erank-proxy on weights." },
  viability: {
    id: "viability-P_L",
    does: "Productive Hierarchy evaluated by FML (Find -> Maintain -> Let-fail) on causal trajectory. Not select.",
  },
  hold: { id: "hold-series", does: "hold_id / hold_m pathing-cohesion readout on residual trajectory." },
  steer: {
    id: "manifold-steer",
    does: "Inference-time residual / Price-surface steer. Does not rewrite Mythos.",
  },
} as const;

export const SOURCES: Record<string, SourceFns> = {
  phi4int8: {
    id: "phi4-int8-attn.o",
    collection: [FN.snapshot],
    claimed: [FN.snapshot, FN.viability],
  },
  steerPaper: {
    id: "manifold-steer-paper",
    collection: [FN.snapshot, FN.steer],
    claimed: [FN.steer, FN.viability],
  },
  residualBoard: {
    id: "residual-board",
    collection: [FN.viability, FN.hold],
    claimed: [FN.viability, FN.hold],
  },
};

export const DEMANDS: Record<string, Demand> = {
  isPl: {
    charge: "Is the INT8 erank-proxy viability P_L?",
    need: [FN.viability],
  },
  trackW: {
    charge: "Take a Track W weight-geometry snapshot.",
    need: [FN.snapshot],
  },
  mythos: {
    charge: "Is this evidence of Mythos routing (not a Mythos number)?",
    need: [FN.snapshot],
  },
  friction: {
    charge: "What systemic issue makes the manifold need steer? Substrate friction vs Mythos routing. Open.",
    need: [FN.steer, FN.snapshot],
  },
};

/**
 * Computes implication-closed `cl(collection) cap cl(demand)` under Horn function entailments.
 * Never intersects `claimed cap demand`.
 */
export function lcdLens(
  source: SourceFns,
  demand: Demand,
  implicationRules: readonly FnImplicationRule[] = [],
): LcdLensVerdict {
  const fnById = new Map<string, Fn>();
  const idxById = new Map<string, number>();
  const idByIdx: string[] = [];

  const registerFn = (f: Fn): number => {
    if (!fnById.has(f.id)) fnById.set(f.id, f);
    let idx = idxById.get(f.id);
    if (idx === undefined) {
      idx = idByIdx.length;
      idxById.set(f.id, idx);
      idByIdx.push(f.id);
    }
    return idx;
  };

  const registerIdOnly = (id: string): number => {
    let idx = idxById.get(id);
    if (idx === undefined) {
      idx = idByIdx.length;
      idxById.set(id, idx);
      idByIdx.push(id);
      fnById.set(id, { id, does: `Entailed function ${id}` });
    }
    return idx;
  };

  for (const f of [...source.collection, ...source.claimed, ...demand.need]) {
    registerFn(f);
  }
  for (const rule of implicationRules) {
    registerFn(rule.consequent);
    for (const antId of rule.antecedents) registerIdOnly(antId);
  }
  for (const f of [...fnById.values()]) {
    for (const targetId of f.implies ?? []) {
      registerIdOnly(targetId);
    }
  }

  const hornRules: HornRule[] = [];
  for (const f of fnById.values()) {
    if (!f.implies || f.implies.length === 0) continue;
    const antIdx = idxById.get(f.id)!;
    for (const targetId of f.implies) {
      hornRules.push({
        antecedentMask: maskFromIndices([antIdx]),
        consequentBit: idxById.get(targetId)!,
      });
    }
  }
  for (const rule of implicationRules) {
    if (rule.antecedents.length === 0) continue;
    hornRules.push({
      antecedentMask: maskFromIndices(rule.antecedents.map((a) => idxById.get(a)!)),
      consequentBit: idxById.get(rule.consequent.id)!,
    });
  }

  const closeFns = (fns: readonly Fn[]): bigint => {
    const startMask = maskFromIndices(fns.map((f) => idxById.get(f.id)!));
    return bipolarClosure(
      { posMask: startMask, negMask: 0n, openMask: 0n },
      { hornRules, exclusions: [] },
    ).posMask;
  };

  const collMask = closeFns(source.collection);
  const claimMask = closeFns(source.claimed);
  const needMask = closeFns(demand.need);

  const meetMask = collMask & needMask;
  const onlyTheirsMask = collMask & ~needMask;
  const onlyOursMask = needMask & ~collMask;
  const claimedNotHeldMask = claimMask & ~collMask;

  const toFns = (mask: bigint): Fn[] =>
    indicesFromMask(mask).map((idx) => fnById.get(idByIdx[idx])!);

  const meet = toFns(meetMask);
  const onlyTheirs = toFns(onlyTheirsMask);
  const onlyOurs = toFns(onlyOursMask);
  const claimedNotHeld = toFns(claimedNotHeldMask);
  const closedCollection = toFns(collMask);
  const closedDemand = toFns(needMask);

  const exclusiveMask = claimedNotHeldMask & needMask;
  const exclusive = exclusiveMask !== 0n;
  const handToSteelman = exclusive || (meet.length === 0 && claimedNotHeld.length > 0);

  let reroot: string;
  if (exclusive) {
    reroot = `LCD lens: they claim a function we demand (${toFns(exclusiveMask).map((f) => f.id).join(", ")}) that cl(collection) does not hold. Two accounts of what the data does. Steelman both. Do not import the claimed function.`;
  } else if (meet.length > 0 && claimedNotHeld.length > 0) {
    reroot = `LCD lens: meet = ${meet.map((f) => f.id).join(", ")}. They also claim ${claimedNotHeld.map((f) => f.id).join(", ")} which cl(collection) does not hold. Use the meet. Drop the claim.`;
  } else if (meet.length > 0) {
    reroot = `LCD lens: meet = ${meet.map((f) => f.id).join(", ")}. cl(collection) covers cl(demand). Still not the same study. Juxtapose on the meet.`;
  } else {
    reroot = `LCD lens: empty meet. cl(collection) holds ${closedCollection.map((f) => f.id).join(", ") || "nothing"}. cl(demand) needs ${closedDemand.map((f) => f.id).join(", ")}. No shared function. Look elsewhere / let-fail. Do not force a join.`;
  }

  return {
    meet,
    onlyTheirs,
    onlyOurs,
    claimedNotHeld,
    closedCollection,
    closedDemand,
    exclusive,
    handToSteelman,
    reroot,
  };
}

export type LcdGuard =
  | { active: false; reason: "no-function-set-data" }
  | {
      active: true;
      law: "identity" | "non-contradiction" | "excluded-middle";
      action: "hold" | "redirect";
      reroot: string;
      exclusive: boolean;
    };

/** Three laws as LCD guard on functions. Skip when there is no data. Not SI. Not LRR. */
export function lcdGuard(
  source?: SourceFns | null,
  demand?: Demand | null,
  implicationRules: readonly FnImplicationRule[] = [],
): LcdGuard {
  if (!source || !demand || source.collection.length === 0 || demand.need.length === 0) {
    return { active: false, reason: "no-function-set-data" };
  }
  const v = lcdLens(source, demand, implicationRules);
  if (v.exclusive) {
    return {
      active: true,
      law: "non-contradiction",
      action: "redirect",
      exclusive: true,
      reroot: v.reroot,
    };
  }
  if (v.meet.length === 0) {
    return {
      active: true,
      law: "identity",
      action: "redirect",
      exclusive: false,
      reroot: v.reroot,
    };
  }
  if (v.claimedNotHeld.length > 0) {
    return {
      active: true,
      law: "excluded-middle",
      action: "hold",
      exclusive: false,
      reroot: v.reroot,
    };
  }
  return {
    active: true,
    law: "identity",
    action: "hold",
    exclusive: false,
    reroot: v.reroot,
  };
}
