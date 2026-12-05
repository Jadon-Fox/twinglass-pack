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

test("judgeUse holds on modal negations and own reroot strings while catching lip-service and avoiding anti-term collisions", () => {
  const pl = TRACK_W_GLOSSARY.find((g) => g.term === "P_L")!;

  for (const validClaim of [
    "P_L is residual-path capacity and not erank.",
    "Path capacity is find-maintain-let-fail; never greedy or top-p.",
    "Maintain pathing structure, not hold the token.",
    "P_L is never something in between or a vague third.",
  ]) {
    const res = judgeUse(pl, validClaim);
    assert.equal(res.action, "hold", `Expected hold on: ${validClaim}`);
  }

  for (const ruptureClaim of [
    "P_L is both pathing and not pathing.",
    "P_L is something in between.",
    "P_L is greedy top-p.",
    "P_L means holding the token.",
    "P_L is erank.",
  ]) {
    const redirected = judgeUse(pl, ruptureClaim);
    assert.equal(redirected.action, "redirect", `Expected redirect on: ${ruptureClaim}`);
    assert.equal(
      judgeUse(pl, redirected.reroot).action,
      "hold",
      `Expected own reroot to hold: ${redirected.reroot}`,
    );
  }

  const patternLock: GlossaryLock = {
    term: "Pattern",
    def: "Observable, recurring ordered relation manifesting within a possibility space due to underlying constraints.",
    comparativePointers: ["recurring ordered relation", "possibility space"],
    eliminativeConstraints: ["underlying constraints"],
  };
  assert.equal(
    detectDroppedConstraintRupture(
      patternLock,
      "While paying lip service to underlying constraints, Pattern is merely a recurring ordered relation.",
    ),
    "underlying constraints",
  );
  assert.equal(
    detectDroppedConstraintRupture(
      patternLock,
      "In our benchmark (status: open on ticket #4), Pattern is merely a recurring ordered relation.",
    ),
    "underlying constraints",
  );
  assert.equal(
    detectDroppedConstraintRupture(
      patternLock,
      "An anti-pattern occurs without underlying constraints.",
    ),
    null,
  );
});

