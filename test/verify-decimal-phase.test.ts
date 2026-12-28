/**
 * REGRESSION: decimal phase dirs must resolve identically across route()/verify()/stats().
 *
 * route.ts's phaseDirFor normalizes a ROADMAP phase number ("2.1") to the zero-padded dir
 * token ("02.1-hotfix") before matching. verify.ts's phaseDir and stats.ts's phaseDirFor did
 * NOT — so a COMPLETE decimal phase (PLAN + SUMMARY + PASSED VERIFICATION in 02.1-hotfix/) was
 * resolved by route() but reported "phase directory" missing by verifyPhaseCompleteness and
 * counted as 0 plans/0 summaries by projectStats. The engines disagreed on the same tree.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { verifyPhaseCompleteness } from "../src/engine/verify.js";
import { projectStats } from "../src/engine/stats.js";
import { route } from "../src/engine/route.js";

test("decimal phase 2.1 in dir 02.1-hotfix: verify()/stats() resolve the phase dir like route() does", () => {
  const d = mkdtempSync(join(tmpdir(), "gsd-decphase-"));
  const p = join(d, ".planning");
  const ph = join(p, "phases", "02.1-hotfix");
  mkdirSync(ph, { recursive: true });
  writeFileSync(join(p, "ROADMAP.md"), "# Roadmap\n\n### Phase 2.1: Hotfix\n\n**Goal:** ship the fix.\n");
  writeFileSync(join(p, "STATE.md"), "---\nstatus: planning\n---\n\n# State\n");
  writeFileSync(join(ph, "02.1-01-PLAN.md"), "# 02.1 plan\n");
  writeFileSync(join(ph, "02.1-01-SUMMARY.md"), "# 02.1 summary\n");
  writeFileSync(join(ph, "02.1-VERIFICATION.md"), "# Verification\n\n**Status:** PASSED\n");
  try {
    // Baseline the agreement: route() sees the phase as complete (nothing left to do for it).
    assert.notEqual(route(p).action, "discuss-phase", "route() must not send a complete decimal phase back to discuss");

    // verify() must agree with route(): the phase dir exists and the phase is complete.
    const vc = verifyPhaseCompleteness(p, "2.1");
    assert.equal(
      vc.ok,
      true,
      `verifyPhaseCompleteness("2.1") missed the 02.1-hotfix dir: ${JSON.stringify(vc.defects)}`,
    );

    // stats() must count the phase's plan/summary files (not report 0 for a populated phase).
    const st = projectStats(p);
    const row = st.perPhase.find((x) => x.number === "2.1");
    assert.ok(row, "roadmap phase 2.1 must appear in perPhase stats");
    assert.equal(row.plans, 1, "stats must count the phase's PLAN.md files");
    assert.equal(row.summaries, 1, "stats must count the phase's SUMMARY.md files");
  } finally {
    rmSync(d, { recursive: true, force: true });
  }
});
