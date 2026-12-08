import assert from "node:assert/strict";
import test from "node:test";
import {
  CausalPosetGraph,
  CircularRingReferee,
  DiamondCoordinator,
  FLAG_0x07_OPEN,
  FLAG_NEG,
  FLAG_OPEN,
  FLAG_POS,
  HourglassCoordinator,
  RAT_ONE,
  RAT_ZERO,
  RING_SEATS,
  S38_VERDICTS,
  SpectralCoordinator,
  TRACKER_AXES,
  TrackerLedger,
  TwinCoordinator,
  canonical1WlIrDigest,
  classifyS38Isomorphism,
  computeCartwrightHararyFrustration,
  condenseTarjanScc,
  evaluateCausalDiamond,
  rat,
  ratCmp,
  ratEq,
  verifyCobordismChain,
} from "./causal-diamond-poset.ts";

test("Pre-poset Tarjan SCC condensation distinguishes CIRC from grounded equilibrium webs and propagates incoming anchors", () => {
  const g = new CausalPosetGraph();

  // 1. Circular web with direct M_prior > 0 -> EQUILIBRIUM_WEB (not CIRC)
  g.upsertNode({ id: "eq1", mPrior: 5n });
  g.upsertNode({ id: "eq2", mPrior: 0n });
  g.upsertEdge({ from: "eq1", to: "eq2" });
  g.upsertEdge({ from: "eq2", to: "eq1" });

  // 2. Circular web with M_prior == 0 on members, BUT incoming anchored edge from anchor0 -> mid -> {in1, in2}
  g.upsertNode({ id: "anchor0", mPrior: 10n });
  g.upsertNode({ id: "mid", mPrior: 0n });
  g.upsertNode({ id: "in1", mPrior: 0n });
  g.upsertNode({ id: "in2", mPrior: 0n });
  g.upsertEdge({ from: "anchor0", to: "mid" });
  g.upsertEdge({ from: "mid", to: "in1" });
  g.upsertEdge({ from: "in1", to: "in2" });
  g.upsertEdge({ from: "in2", to: "in1" });

  // 3. Ungrounded circular web fed only by an unanchored tail (M_prior == 0 everywhere) -> CIRC!
  g.upsertNode({ id: "unanchored_tail", mPrior: 0n });
  g.upsertNode({ id: "circ1", mPrior: 0n });
  g.upsertNode({ id: "circ2", mPrior: 0n });
  g.upsertEdge({ from: "unanchored_tail", to: "circ1" });
  g.upsertEdge({ from: "circ1", to: "circ2" });
  g.upsertEdge({ from: "circ2", to: "circ1" });

  const cond = condenseTarjanScc(g);
  assert.equal(cond.circComponents.length, 1);
  assert.deepEqual(cond.circComponents[0].members, ["circ1", "circ2"]);
  assert.equal(cond.equilibriumWebComponents.length, 2);

  const tailScc = cond.sccs[cond.nodeToScc.get("unanchored_tail")!];
  assert.equal(tailScc.kind, "SLIP_UNANCHORED");
  assert.equal(tailScc.isCirc, false);
});

test("3-bit monotonic flags (POS|NEG|OPEN) and TOMBSTONE retraction overlay preserve custody while updating active DAG", () => {
  const g = new CausalPosetGraph();
  g.upsertNode({ id: "p", mPrior: 1n });
  g.upsertNode({ id: "a", mPrior: 0n });
  g.upsertNode({ id: "b", mPrior: 0n });
  g.upsertNode({ id: "q", mPrior: 0n });

  g.upsertEdge({ id: "e_pa", from: "p", to: "a", flags: FLAG_POS });
  g.upsertEdge({ id: "e_aq", from: "a", to: "q", flags: FLAG_POS });
  // Monotonic OR: adding FLAG_OPEN quarantines path p -> b -> q (`0x07 OPEN` zero-force)
  g.upsertEdge({ id: "e_pb", from: "p", to: "b", flags: FLAG_POS });
  g.upsertEdge({ id: "e_pb", from: "p", to: "b", flags: FLAG_OPEN });
  g.upsertEdge({ id: "e_bq", from: "b", to: "q", flags: FLAG_POS });

  const d1 = evaluateCausalDiamond(condenseTarjanScc(g), "p", "q");
  assert.deepEqual(d1.diamondMembers, ["a", "p", "q"]);

  // Tombstone edge e_aq: custody still holds e_aq, active causal diamond becomes unreachable
  g.tombstoneEdge("e_aq", "retracted obsolete bridge");
  assert.ok(g.getEdgeCustody("e_aq"));
  assert.equal(g.isEdgeTombstoned("e_aq"), true);

  const d2 = evaluateCausalDiamond(condenseTarjanScc(g), "p", "q");
  assert.equal(d2.reachable, false);
});

test("B1, B2, B3: Myrheim-Meyer R, Hasse rho_TR, SLIP, Dinic dual waist (hourglass vs multi-rail), and SLEEP_DOOR horizon cuts", () => {
  // 1. Single-hub hourglass with transitive shortcut + outgoing/incoming horizon cuts
  const hg = new CausalPosetGraph();
  hg.upsertNode({ id: "p", mPrior: 3n });
  for (const id of ["a1", "a2", "a3", "hub", "b1", "b2", "b3", "q", "leak_out", "ext_in"]) {
    hg.upsertNode({ id, mPrior: 0n });
  }
  for (const a of ["a1", "a2", "a3"]) {
    hg.upsertEdge({ from: "p", to: a });
    hg.upsertEdge({ from: a, to: "hub" });
  }
  for (const b of ["b1", "b2", "b3"]) {
    hg.upsertEdge({ from: "hub", to: b });
    hg.upsertEdge({ from: b, to: "q" });
  }
  // Redundant transitive shortcut p -> hub
  hg.upsertEdge({ from: "p", to: "hub" });
  // Outgoing ray pruned by J-(q): hub -> leak_out
  hg.upsertEdge({ from: "hub", to: "leak_out" });
  // Incoming constraint outside J+(p): ext_in -> b1 (triggers SLEEP_DOOR!)
  hg.upsertEdge({ from: "ext_in", to: "b1" });

  const mHg = evaluateCausalDiamond(condenseTarjanScc(hg), "p", "q");
  assert.equal(mHg.reachable, true);
  assert.equal(mHg.b1.vertexCount, 9); // p, a1..a3, hub, b1..b3, q
  // Hasse has 12 cover edges; raw has 13 (with p->hub shortcut) => rho_TR = 12/13
  assert.equal(ratEq(mHg.b1.rhoTr, rat(12, 13)), true);
  assert.equal(mHg.b1.hasUnanchoredSlip, false);

  // Single-hub bottleneck: kappa_V = 1, A_Dilworth = 3 => eta_waist = 1/3
  assert.equal(mHg.b2.kappaV, 1);
  assert.equal(mHg.b2.aDilworth, 3);
  assert.equal(ratEq(mHg.b2.etaWaist, rat(1, 3)), true);

  // Horizon cuts: Lambda_out = 1 (hub -> leak_out), Lambda_in = 1 (ext_in -> b1 => SLEEP_DOOR)
  assert.equal(mHg.b3.lambdaOut, 1);
  assert.equal(mHg.b3.lambdaIn, 1);
  assert.equal(mHg.b3.sleepDoorRequired, true);

  // 2. True independent 3-rail diamond (unanchored p -> flags SLIP!)
  const rails = new CausalPosetGraph();
  for (const r of ["r1", "r2", "r3"]) {
    rails.upsertEdge({ from: "p", to: r });
    rails.upsertEdge({ from: r, to: "q" });
  }
  const mRails = evaluateCausalDiamond(condenseTarjanScc(rails), "p", "q");
  assert.equal(mRails.b1.hasUnanchoredSlip, true);
  assert.equal(mRails.b2.kappaV, 3);
  assert.equal(mRails.b2.aDilworth, 3);
  assert.equal(ratEq(mRails.b2.etaWaist, RAT_ONE), true);
  assert.equal(mRails.b3.lambdaIn, 0);
  assert.equal(mRails.b3.sleepDoorRequired, false);
});

test("B4: Rota-Hall Mobius cancels serial chains to exact 0 and Cartwright-Harary Phi_contradict is spanning-tree invariant", () => {
  // Deterministic 4-node serial chain p -> x -> y -> q (plus shortcut p -> y)
  const chain = new CausalPosetGraph();
  chain.upsertNode({ id: "p", mPrior: 1n });
  chain.upsertEdge({ from: "p", to: "x" });
  chain.upsertEdge({ from: "x", to: "y" });
  chain.upsertEdge({ from: "y", to: "q" });
  chain.upsertEdge({ from: "p", to: "y" });
  const mChain = evaluateCausalDiamond(condenseTarjanScc(chain), "p", "q");
  assert.equal(ratEq(mChain.b1.rOrdering, RAT_ONE), true);
  assert.equal(mChain.b4.muD, 0n);
  assert.equal(mChain.b4.phiContradict, 0);

  // Two triangles sharing one positive spine edge (x -> y) and carrying ONLY ONE negative exclusion (x -/-> z):
  // A naive spanning-tree chord counter can report 2 frustrated fundamental cycles depending on tree choice,
  // whereas exact Cartwright-Harary frustration index reports 1!
  const signed = new CausalPosetGraph();
  signed.upsertNode({ id: "p", mPrior: 1n });
  signed.upsertEdge({ from: "p", to: "x", flags: FLAG_POS });
  signed.upsertEdge({ from: "x", to: "y", flags: FLAG_POS });
  signed.upsertEdge({ from: "y", to: "z", flags: FLAG_POS });
  signed.upsertEdge({ from: "x", to: "w", flags: FLAG_POS });
  signed.upsertEdge({ from: "w", to: "y", flags: FLAG_POS });
  signed.upsertEdge({ from: "z", to: "q", flags: FLAG_POS });
  // Single negative exclusion closing frustrated triangle (x, y, z)
  signed.upsertEdge({ id: "neg_xz", from: "x", to: "z", flags: FLAG_NEG });
  // Quarantined 0x07 OPEN edge must contribute 0 frustration
  signed.upsertEdge({ id: "open_pq", from: "p", to: "q", flags: FLAG_0x07_OPEN });

  const mSigned = evaluateCausalDiamond(condenseTarjanScc(signed), "p", "q");
  assert.equal(mSigned.b4.phiContradict, 1);

  // Two internally coherent camps {a1 -> a2} and {b1 -> b2} linked by TWO cross-camp negative exclusions
  // form an even-negative 4-cycle (a1 -> a2 -/-> b2 <- b1 <-/- a1) => Cartwright-Harary balanced (0 frustration)!
  const twoCamps = new CausalPosetGraph();
  twoCamps.upsertEdge({ from: "a1", to: "a2", flags: FLAG_POS });
  twoCamps.upsertEdge({ from: "b1", to: "b2", flags: FLAG_POS });
  twoCamps.upsertEdge({ id: "neg1", from: "a1", to: "b1", flags: FLAG_NEG });
  twoCamps.upsertEdge({ id: "neg2", from: "a2", to: "b2", flags: FLAG_NEG });
  const chTwoCamps = computeCartwrightHararyFrustration(
    twoCamps,
    new Set(["a1", "a2", "b1", "b2"]),
  );
  assert.equal(chTwoCamps.determinateSignedEdgeCount, 4);
  assert.equal(chTwoCamps.frustrationRank, 0);
});

test("B5 & Cobordism: 2D Directed Forman-Ricci, shell shear, exact-rational resolvent f_0^Q in [0,1), and non-tautological cobordism", () => {
  // Triangulated Feed-Forward Loop vs high-fan-out sheared hub
  const g = new CausalPosetGraph();
  g.upsertNode({ id: "p", mPrior: 2n });
  // Coherent triangulated wing: p -> a, p -> b, a -> b, a -> q, b -> q
  g.upsertEdge({ from: "p", to: "a" });
  g.upsertEdge({ from: "p", to: "b" });
  g.upsertEdge({ from: "a", to: "b" });
  g.upsertEdge({ from: "a", to: "q" });
  g.upsertEdge({ from: "b", to: "q" });

  // Anisotropic hub wing in same depth shell as {a, b}: p -> hub -> {h1, h2, h3, h4} -> q
  g.upsertEdge({ from: "p", to: "hub" });
  for (const h of ["h1", "h2", "h3", "h4"]) {
    g.upsertEdge({ from: "hub", to: h });
    g.upsertEdge({ from: h, to: "q" });
  }

  const cond = condenseTarjanScc(g);
  const m = evaluateCausalDiamond(cond, "p", "q");

  for (const ec of m.b5.edgeCurvatures) {
    assert.equal(ratCmp(ec.uStarQ, RAT_ZERO) >= 0, true);
    assert.equal(ratCmp(ec.f0Q, RAT_ZERO) >= 0, true);
    assert.equal(ratCmp(ec.f0Q, RAT_ONE) < 0, true);
  }

  const sccA = cond.nodeToScc.get("a")!;
  const sccB = cond.nodeToScc.get("b")!;
  const sccHub = cond.nodeToScc.get("hub")!;
  const sccH1 = cond.nodeToScc.get("h1")!;

  const fflEdge = m.b5.edgeCurvatures.find((e) => e.fromScc === sccA && e.toScc === sccB)!;
  const hubEdge = m.b5.edgeCurvatures.find((e) => e.fromScc === sccHub && e.toScc === sccH1)!;

  // Triangulated FFL edge has strictly higher Forman-Ricci curvature and strictly lower f0Q than untriangulated hub fan-out
  assert.ok(fflEdge.formanRicci2D > hubEdge.formanRicci2D);
  assert.equal(ratCmp(fflEdge.f0Q, hubEdge.f0Q) < 0, true);

  // Cobordism chaining through coherent waypoint `a`:
  // - `a` is in D_direct(p, q)
  // - non-tautological retention rho_cobord < 1 (constraining through `a` omits the `hub` wing!)
  // - zero-shear hop chain stays within horizon budget L = 1
  const validCob = verifyCobordismChain(cond, ["p", "a", "q"], RAT_ONE);
  assert.equal(validCob.valid, true);
  assert.equal(validCob.allWaypointsInDirectDiamond, true);
  assert.equal(ratCmp(validCob.rhoCobord, RAT_ZERO) > 0, true);
  assert.equal(ratCmp(validCob.rhoCobord, RAT_ONE) < 0, true);

  // Off-diamond drifted waypoint `drifted` fails waypoint inclusion
  g.upsertEdge({ from: "p", to: "drifted" });
  const condDrift = condenseTarjanScc(g);
  const badWaypoint = verifyCobordismChain(condDrift, ["p", "drifted", "q"], RAT_ONE);
  assert.equal(badWaypoint.valid, false);
  assert.equal(badWaypoint.allWaypointsInDirectDiamond, false);
  assert.deepEqual(badWaypoint.missingWaypointIds, ["drifted"]);

  // Multi-hop cumulative shear exceeding tight horizon budget fails non-tautological budget check
  const highShearChain = new CausalPosetGraph();
  highShearChain.upsertNode({ id: "s0", mPrior: 1n });
  // Build two serial fan-out hubs s0 -> {u1..u4} -> mid -> {v1..v4} -> s2 so each hop has u_* > 0
  for (const u of ["u1", "u2", "u3", "u4"]) {
    highShearChain.upsertEdge({ from: "s0", to: u });
    highShearChain.upsertEdge({ from: u, to: "mid" });
  }
  // Add uneven branch on u1 to induce non-zero shell shear and negative Forman-Ricci
  for (const extra of ["e1", "e2", "e3"]) {
    highShearChain.upsertEdge({ from: "u1", to: extra });
    highShearChain.upsertEdge({ from: extra, to: "mid" });
  }
  for (const v of ["v1", "v2", "v3", "v4"]) {
    highShearChain.upsertEdge({ from: "mid", to: v });
    highShearChain.upsertEdge({ from: v, to: "s2" });
  }
  for (const extra of ["f1", "f2", "f3"]) {
    highShearChain.upsertEdge({ from: "v1", to: extra });
    highShearChain.upsertEdge({ from: extra, to: "s2" });
  }
  const condShear = condenseTarjanScc(highShearChain);
  const tightBudget = verifyCobordismChain(condShear, ["s0", "mid", "s2"], rat(1, 2));
  assert.equal(tightBudget.allWaypointsInDirectDiamond, true);
  assert.equal(tightBudget.withinHorizonBudget, false);
  assert.equal(tightBudget.valid, false);

  // Archetypal Hourglass glued directly at its single-vertex waist `hub` (`kappa_V(p,hub)=2`, `kappa_V(hub,q)=2`, `kappa_V(p,q)=1`)
  const waistHg = new CausalPosetGraph();
  waistHg.upsertNode({ id: "p", mPrior: 1n });
  for (const a of ["a1", "a2"]) {
    waistHg.upsertEdge({ from: "p", to: a });
    waistHg.upsertEdge({ from: a, to: "hub" });
  }
  for (const b of ["b1", "b2"]) {
    waistHg.upsertEdge({ from: "hub", to: b });
    waistHg.upsertEdge({ from: b, to: "q" });
  }
  const waistCob = verifyCobordismChain(condenseTarjanScc(waistHg), ["p", "hub", "q"], rat(10, 1));
  assert.equal(waistCob.valid, true);
  assert.equal(waistCob.capacityBoundHolds, true);
  assert.equal(ratEq(waistCob.rhoCobord, RAT_ONE), true);

  // Exact decimal/scientific float rationalization in rat()
  assert.equal(ratEq(rat(1.5, 2), rat(3, 4)), true);
  assert.equal(ratEq(rat(0.125, 1), rat(1, 8)), true);
  assert.throws(() => rat(Number.NaN, 1), /finite/);
});

test("McKay 1-WL + IR canonical digest separates C_6 from K_3+K_3 and classifies all 5 S38 verdict states", () => {
  assert.equal(S38_VERDICTS.length, 5);

  // Classic 1-WL failure benchmark: directed 6-cycle C_6 vs two disjoint directed 3-cycles K_3 + K_3
  // Every vertex in both graphs has in-degree 1 and out-degree 1, so plain 1-WL assigns uniform color to all 6 vertices!
  const c6 = new CausalPosetGraph({ localityMask: 1n << 19n, hubId: "hub-llmve" });
  for (let i = 0; i < 6; i += 1) {
    c6.upsertEdge({ from: `n${i}`, to: `n${(i + 1) % 6}` });
  }
  const k3k3 = new CausalPosetGraph({ localityMask: 1n << 19n, hubId: "hub-llmve" });
  for (let i = 0; i < 3; i += 1) {
    k3k3.upsertEdge({ from: `a${i}`, to: `a${(i + 1) % 3}` });
    k3k3.upsertEdge({ from: `b${i}`, to: `b${(i + 1) % 3}` });
  }
  assert.notEqual(canonical1WlIrDigest(c6), canonical1WlIrDigest(k3k3));

  // Permutation invariance + 5-state S38 verdict lattice:
  // 1. S38_IDENTITY
  const gBase = new CausalPosetGraph({ localityMask: 1n << 19n, hubId: "hub-llmve" });
  gBase.upsertEdge({ from: "E", to: "Phi_E" });
  gBase.upsertEdge({ from: "Phi_E", to: "L" });
  gBase.upsertEdge({ from: "E", to: "L" }); // Asymmetric feed-forward triangle

  const gSame = new CausalPosetGraph({ localityMask: 1n << 19n, hubId: "hub-llmve" });
  gSame.upsertEdge({ from: "E", to: "Phi_E" });
  gSame.upsertEdge({ from: "Phi_E", to: "L" });
  gSame.upsertEdge({ from: "E", to: "L" });
  const vId = classifyS38Isomorphism(gBase, gSame);
  assert.equal(vId.verdict, "S38_IDENTITY");
  assert.equal(vId.isIdentity, true);

  // 2. S38_INTRA_ISO (relabeled referents inside the same locality/hub)
  const gIntra = new CausalPosetGraph({ localityMask: 1n << 19n, hubId: "hub-llmve" });
  gIntra.upsertEdge({ from: "X2", to: "X0" });
  gIntra.upsertEdge({ from: "X0", to: "X1" });
  gIntra.upsertEdge({ from: "X2", to: "X1" });
  const vIntra = classifyS38Isomorphism(gBase, gIntra);
  assert.equal(vIntra.verdict, "S38_INTRA_ISO");
  assert.equal(vIntra.isIdentity, false);

  // 3. S38_CHUB_ISO (LLMVE bit 19 <-> HSVE bit 20 cross-domain isomorphism, S38 isIdentity === false)
  const gHsve = new CausalPosetGraph({ localityMask: 1n << 20n, hubId: "hub-hsve" });
  gHsve.upsertEdge({ from: "PSU_In", to: "Net_Power" });
  gHsve.upsertEdge({ from: "Net_Power", to: "Compute_Work" });
  gHsve.upsertEdge({ from: "PSU_In", to: "Compute_Work" });
  const vChub = classifyS38Isomorphism(gBase, gHsve);
  assert.equal(vChub.verdict, "S38_CHUB_ISO");
  assert.equal(vChub.isIdentity, false);

  // 4. S38_CHIRAL_MIRROR (polarity-flipped signed asymmetric graph that is NOT self-dual under reversal)
  const gSigned = new CausalPosetGraph({ localityMask: 1n << 19n, hubId: "hub-llmve" });
  gSigned.upsertEdge({ from: "A", to: "B", flags: FLAG_POS });
  gSigned.upsertEdge({ from: "A", to: "C", flags: FLAG_POS });
  gSigned.upsertEdge({ from: "B", to: "C", flags: FLAG_NEG });

  const gFlipped = new CausalPosetGraph({ localityMask: 1n << 19n, hubId: "hub-llmve" });
  gFlipped.upsertEdge({ from: "A", to: "B", flags: FLAG_NEG });
  gFlipped.upsertEdge({ from: "A", to: "C", flags: FLAG_NEG });
  gFlipped.upsertEdge({ from: "B", to: "C", flags: FLAG_POS });
  const vChiral = classifyS38Isomorphism(gSigned, gFlipped);
  assert.equal(vChiral.verdict, "S38_CHIRAL_MIRROR");
  assert.equal(vChiral.isIdentity, false);

  // 5. S38_OPEN_0x07 (quarantined OPEN bond fails closed)
  const gOpen = new CausalPosetGraph({ localityMask: 1n << 19n, hubId: "hub-llmve" });
  gOpen.upsertEdge({ from: "E", to: "Phi_E" });
  gOpen.upsertEdge({ from: "Phi_E", to: "L", flags: FLAG_0x07_OPEN });
  const vOpen = classifyS38Isomorphism(gBase, gOpen);
  assert.equal(vOpen.verdict, "S38_OPEN_0x07");
  assert.equal(vOpen.reason, "OPEN_0x07_QUARANTINE");

  // High-automorphism scaling & permutation invariance (31-node star, 24-node K_{12,12}, 32-node 16*K_2 matching, 16-node hypercube Q_4)
  const starA = new CausalPosetGraph();
  const starB = new CausalPosetGraph();
  for (let i = 0; i < 30; i += 1) {
    starA.upsertEdge({ from: "hub_A", to: `leaf_${i}` });
    starB.upsertEdge({ from: "root_B", to: `node_${(i * 11 + 7) % 30}` });
  }
  assert.equal(canonical1WlIrDigest(starA), canonical1WlIrDigest(starB));

  const bipA = new CausalPosetGraph();
  const bipB = new CausalPosetGraph();
  for (let i = 0; i < 12; i += 1) {
    for (let j = 0; j < 12; j += 1) {
      bipA.upsertEdge({ from: `L${i}`, to: `R${j}` });
      bipB.upsertEdge({ from: `U${(i * 5 + 3) % 12}`, to: `V${(j * 7 + 1) % 12}` });
    }
  }
  assert.equal(canonical1WlIrDigest(bipA), canonical1WlIrDigest(bipB));

  const m16A = new CausalPosetGraph();
  const m16B = new CausalPosetGraph();
  for (let i = 0; i < 16; i += 1) {
    m16A.upsertEdge({ from: `a_${i}`, to: `b_${i}` });
    const pi = (i * 9 + 5) % 16;
    m16B.upsertEdge({ from: `p_${pi}`, to: `q_${pi}` });
  }
  assert.equal(canonical1WlIrDigest(m16A), canonical1WlIrDigest(m16B));

  const q4A = new CausalPosetGraph();
  const q4B = new CausalPosetGraph();
  const perm16 = [11, 3, 14, 6, 9, 1, 12, 4, 15, 7, 10, 2, 13, 5, 8, 0];
  for (let u = 0; u < 16; u += 1) {
    for (let bit = 0; bit < 4; bit += 1) {
      const v = u ^ (1 << bit);
      if (u < v) {
        q4A.upsertEdge({ from: `n${u}`, to: `n${v}` });
        q4A.upsertEdge({ from: `n${v}`, to: `n${u}` });
        q4B.upsertEdge({ from: `m${perm16[u]}`, to: `m${perm16[v]}` });
        q4B.upsertEdge({ from: `m${perm16[v]}`, to: `m${perm16[u]}` });
      }
    }
  }
  assert.equal(canonical1WlIrDigest(q4A), canonical1WlIrDigest(q4B));
});

test("TrackerLedger, Twin/Diamond/Hourglass/Spectral Coordinators, and 8-Seat CircularRingReferee enforce all domain locks", () => {
  // 1. TrackerLedger (7 axes + DEAD_COORDINATE + stagger + PAIR_GUTTER)
  assert.equal(TRACKER_AXES.length, 7);
  const ledgerA = new TrackerLedger();
  assert.equal(ledgerA.shouldStagger(), true);
  ledgerA.nameAxis("event-plane", "transformer-residual");
  ledgerA.nameAxis("g-definition", "waist-gram-matrix");
  ledgerA.markDeadCoordinate("energy", "quoted: scalar tank coordinate died under S65");
  assert.throws(() => ledgerA.nameAxis("energy", "reopen"), /DEAD_COORDINATE/);
  ledgerA.nameAxis("path", "Find -> Maintain -> Let-fail");
  ledgerA.nameAxis("units", "exact-rational");
  ledgerA.nameAxis("locks", "P1-P6");
  assert.equal(ledgerA.shouldStagger(), true); // `residue` still OPEN
  ledgerA.nameAxis("residue", "quoted: open decomposition");
  assert.equal(ledgerA.shouldStagger(), false);

  const ledgerB = new TrackerLedger();
  ledgerB.nameAxis("event-plane", "hardware-substrate");
  const merged = ledgerA.mergeFrom(ledgerB);
  assert.equal(merged.pairGutter, true);

  // 2. TwinCoordinator enforces Lattice XOR Twin
  assert.throws(
    () =>
      new TwinCoordinator({
        charge: "test",
        latticeActive: true,
        earnedExclusiveSplitQuote: "quoted split",
      }),
    /Lattice XOR Twin/,
  );
  const twin = new TwinCoordinator({
    charge: "test",
    latticeActive: false,
    earnedExclusiveSplitQuote: "quoted: A and B cannot both hold",
  });
  twin.appendIsolated("reason", "reason evidence");
  twin.appendIsolated("disconfirm", "disconfirm counterexample");
  assert.throws(
    () => twin.appendIsolated("disconfirm", "peek", { readOtherTrack: true }),
    /contamination/,
  );
  const cleanProof = {
    tetrahedralSelfCritiquePassed: true,
    semanticIntegrityClear: true,
    dataIntegrityClear: true,
  };
  const twinOut = twin.prepareCollateHandoff(cleanProof, cleanProof);
  assert.equal(twinOut.handoffTarget, "collate-hourglass");

  // 3. DiamondCoordinator (repeatable 2-agent split-and-return, rejects antithesis, requires T1-T4 + SI^LCD)
  const diamond = new DiamondCoordinator("investigate tau vs friction");
  assert.throws(
    () => diamond.startActionRound("route A", "assigned opposite antithesis"),
    /antithesis/,
  );
  diamond.startActionRound("KV lineage dropout", "RLHF forced-hold overhead");
  diamond.recordEvidence("A", "measured KV succession loss");
  diamond.recordEvidence("B", "measured forced-hold drag");
  assert.throws(
    () =>
      diamond.convergeRound({
        proofA: { ...cleanProof, tetrahedralSelfCritiquePassed: false },
        proofB: cleanProof,
        resolution: "SYNTHESIS",
      }),
    /tetrahedral self-critique/,
  );
  const dRound1 = diamond.convergeRound({
    proofA: cleanProof,
    proofB: cleanProof,
    resolution: "SYNTHESIS",
  });
  assert.equal(dRound1.roundNumber, 1);
  // Repeatable: run a second Diamond round
  diamond.startActionRound("follow-up layer 12", "follow-up layer 24");
  diamond.recordEvidence("A", "L12 data");
  diamond.recordEvidence("B", "L24 data");
  const dRound2 = diamond.convergeRound({
    proofA: cleanProof,
    proofB: cleanProof,
    resolution: "DEBATE",
  });
  assert.equal(dRound2.roundNumber, 2);

  // 4. HourglassCoordinator (repeated divergence -> constriction cycles)
  const hourglass = new HourglassCoordinator("sparse incidence", "poset curvature");
  hourglass.gather("A", "cycle 1 A");
  hourglass.gather("B", "cycle 1 B");
  const c1 = hourglass.constrict({ proofA: cleanProof, proofB: cleanProof, resolution: "SYNTHESIS" });
  assert.equal(c1.cycle, 1);
  assert.equal(c1.closed, false);
  hourglass.gather("A", "cycle 2 A");
  hourglass.gather("B", "cycle 2 B");
  const c2 = hourglass.constrict({
    proofA: cleanProof,
    proofB: cleanProof,
    resolution: "SYNTHESIS",
    closeCycle: true,
  });
  assert.equal(c2.cycle, 2);
  assert.equal(c2.closed, true);

  // 5. SpectralCoordinator (caustic spawn + auditor pairing)
  const spectral = new SpectralCoordinator("core-route");
  const child = spectral.spawnOnCausticOverlap({
    parentId: "walker-1",
    functionSet: "sibling-diamond-cover",
    improperEvidence: "quoted: caustic Theta -> 0 on single hub",
    otherTrackEvidence: "quoted: overlap |O_ij| >= 2 with non-trapped sibling",
  });
  assert.equal(child.id, "walker-2");
  const paired = spectral.pairByOutsideAuditor({
    walkerA: "walker-1",
    walkerB: "walker-2",
    proofA: cleanProof,
    proofB: cleanProof,
  });
  assert.equal(paired.handoffTarget, "collate-hourglass");

  // 6. CircularRingReferee (8 seats, digest-change wake, refuses calendar / fork / stale digest / remainder)
  assert.equal(RING_SEATS.length, 8);
  const ring = new CircularRingReferee({ initialSeat: "Energy" });
  assert.throws(
    () =>
      ring.sleepLiveSeat({
        whyNeighbor: "cannot carry overhead",
        otherTrackEvidence: "Overhead", // Forbidden non-seat!
        thesisExpression: "E_t",
        layerIndex: 1,
      }),
    /Invalid ring seat/,
  );
  const pktE1 = ring.sleepLiveSeat({
    whyNeighbor: "cannot carry Path routing",
    otherTrackEvidence: "Path",
    thesisExpression: "E -> Phi_E",
    layerIndex: 1,
  });
  assert.ok(pktE1.digest.length === 64);

  // Calendar and transcript-fork wakes are refused
  assert.equal(ring.authorizeWake("Path", { trigger: "calendar" }).authorized, false);
  assert.equal(ring.authorizeWake("Path", { inheritTranscriptHistory: true }).authorized, false);

  // Valid neighbor-quote wake succeeds with contextSource = "new"
  const wakePath1 = ring.authorizeWake("Path");
  assert.equal(wakePath1.authorized, true);
  assert.equal(wakePath1.quotingNeighbor, "Energy");
  assert.equal(wakePath1.contextSource, "new");

  // Path sleeps without quoting Path; attempting to wake Path again on Energy's UNCHANGED digest is refused!
  ring.sleepLiveSeat({
    whyNeighbor: "done",
    otherTrackEvidence: "none",
    thesisExpression: "FML frame",
    layerIndex: 1,
  });
  const staleWake = ring.authorizeWake("Path");
  assert.equal(staleWake.authorized, false);
});
