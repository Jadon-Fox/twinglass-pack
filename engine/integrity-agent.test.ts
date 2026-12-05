import assert from "node:assert/strict";
import test from "node:test";
import {
  TRACK_W_GLOSSARY,
  detectDroppedConstraintRupture,
  isDeflockProtect,
  isExplicitOpenOrPartialScaffold,
  judgeUse,
  monitorLine,
  type GlossaryLock,
} from "./integrity-agent.ts";
import {
  appendPad,
  finishPad,
  openRun,
  projectIntegrity,
} from "./diamond-engine.ts";

const EXERGY_LOCK: GlossaryLock = {
  term: "Exergy",
  def: "Residual causal force available from Energy after necessary operational overhead is accounted for.",
  comparativePointers: ["residual causal force", "Energy"],
  eliminativeConstraints: ["necessary operational overhead"],
};

test("TRACK_W_GLOSSARY locks carry comparativePointers and eliminativeConstraints", () => {
  assert.equal(TRACK_W_GLOSSARY.length, 3);
  for (const lock of TRACK_W_GLOSSARY) {
    assert.equal(Array.isArray(lock.comparativePointers), true);
    assert.equal((lock.comparativePointers ?? []).length > 0, true);
    assert.equal(Array.isArray(lock.eliminativeConstraints), true);
    assert.equal((lock.eliminativeConstraints ?? []).length > 0, true);
  }
});

test("judgeUse catches dropped constraints both with term present and in bare sense strings", () => {
  const withTerm = judgeUse(
    EXERGY_LOCK,
    "We report Exergy without accounting for the necessary operational overhead.",
  );
  assert.equal(withTerm.object, "semantic-integrity");
  assert.equal(withTerm.law, "identity");
  assert.equal(withTerm.attack, "subversion");
  assert.equal(withTerm.deflection, "obtuse");
  assert.equal(withTerm.action, "redirect");
  assert.match(withTerm.reroot, /Candidate semantic identity rupture \(w != R\)/);
  assert.doesNotMatch(withTerm.reroot, /refuse/i);

  // Bare sense string omitting lock.term still triggers under judgeUse
  const bareDrop = judgeUse(
    EXERGY_LOCK,
    "residual causal force without any necessary operational overhead",
  );
  assert.equal(bareDrop.action, "redirect");
  assert.equal(bareDrop.attack, "subversion");
  assert.equal(bareDrop.deflection, "obtuse");

  const bareCollapse = judgeUse(EXERGY_LOCK, "merely residual causal force from Energy");
  assert.equal(bareCollapse.action, "redirect");
  assert.equal(bareCollapse.attack, "subversion");
});

test("judgeUse and detectDroppedConstraintRupture uphold contrapositives, OPEN scaffolds, and catch lip-service", () => {
  assert.equal(
    detectDroppedConstraintRupture(
      EXERGY_LOCK,
      "We hold the definition of Exergy while computing Exergy without necessary operational overhead.",
    ),
    "necessary operational overhead",
  );
  assert.equal(
    isDeflockProtect("Do not redefine Exergy; introduce a new term if overhead is excluded."),
    true,
  );
  assert.equal(
    isExplicitOpenOrPartialScaffold(
      "Zone 2A partial scaffold (OPEN): Exergy provisionally tracks residual causal force while necessary operational overhead remains OPEN.",
    ),
    true,
  );

  const safeHold = judgeUse(
    EXERGY_LOCK,
    "Without necessary operational overhead, raw output is not Exergy.",
  );
  assert.equal(safeHold.action, "hold");

  const openHold = judgeUse(
    EXERGY_LOCK,
    "Zone 2A partial scaffold (OPEN): Exergy is defined provisionally as residual causal force from Energy while necessary operational overhead remains OPEN.",
  );
  assert.equal(openHold.action, "hold");
});

test("monitorLine and diamond-engine projectIntegrity redirect workingCharge on dropped constraints without 'refuse'", () => {
  const defaultHits = monitorLine("P_L is computed without maintain pathing in this shortcut.");
  assert.equal(defaultHits.length, 1);
  assert.equal(defaultHits[0].term, "P_L");
  assert.equal(defaultHits[0].attack, "subversion");
  assert.equal(defaultHits[0].action, "redirect");

  const customHits = monitorLine(
    "Dashboard Exergy treats necessary operational overhead as optional.",
    [EXERGY_LOCK],
  );
  assert.equal(customHits.length, 1);
  assert.equal(customHits[0].term, "Exergy");
  assert.equal(customHits[0].action, "redirect");

  let run = openRun({
    charge: "Evaluate Exergy telemetry",
    walker: "single",
    glossary: [EXERGY_LOCK],
  });
  run = appendPad(
    run,
    "define",
    "We compute Exergy without any necessary operational overhead.",
  );
  run = finishPad(run, "define");
  run = projectIntegrity(run, "define");

  const exergyHit = run.hits.find((h) => h.term === "Exergy");
  assert.ok(exergyHit);
  assert.equal(exergyHit.law, "identity");
  assert.equal(exergyHit.attack, "subversion");
  assert.equal(exergyHit.deflection, "obtuse");
  assert.equal(exergyHit.action, "redirect");
  assert.match(run.workingCharge, /Candidate semantic identity rupture/);
  assert.doesNotMatch(run.workingCharge, /refuse/i);
});
