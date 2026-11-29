import "./book-geometry.test.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { adventure, awardExpedition, DAILY_REWARD, expedition } from "../js/expedition.mjs";
import { readFileSync } from "node:fs";
import {
  annual,
  grade,
  score,
  state,
  rankSubjects,
  offset,
} from "../js/core.mjs";
import { validate } from "../js/validate.mjs";
const profile = JSON.parse(
  readFileSync(new URL("../data/demo.json", import.meta.url)),
);
test("pesos, prioridade do boletim, limites e arredondamento", () => {
  assert.equal(annual({ s1: 4, s2: 7 }), 6);
  assert.equal(annual({ s1: 4, s2: 7, official: 5.8 }), 5.8);
  assert.equal(grade({ official: 5.8, rf: 6.2 }).passed, true);
  assert.equal(grade({ official: 5.8, rf: 6.1 }).passed, false);
  assert.equal(grade({ official: 5.8 }).min, 6.2);
  assert.equal(grade({ official: 7 }).passed, true);
  assert.equal(annual({ s1: 5 }), null);
  assert.equal(score(6.789, { rule: "Truncar" }), 6.78);
});
test("perfil, diário e banco de questões versionados", () => {
  validate(profile, "profile");
  let s = state(profile);
  validate(JSON.parse(JSON.stringify(s)), "backup");
  assert.equal(s.missions.length, 7);
  assert.equal(rankSubjects(s).length, 10);
  assert.equal(offset("2028-02-28", 1), "2028-02-29");
  assert.throws(() => validate({ ...profile, version: 2 }, "profile"));
  assert.throws(() =>
    validate(
      {
        ...profile,
        subjects: [{ id: "bad", name: "X", element: "Geo", official: 11 }],
      },
      "profile",
    ),
  );
  validate(
    JSON.parse(readFileSync(new URL("../data/questoes.json", import.meta.url))),
    "questions",
    s,
  );
});

test("expedições registram o bônus uma única vez por dia e preservam a sequência", () => {
  const state = { history: [], attempts: [] };
  const day = "2026-11-27";
  assert.equal(awardExpedition(state, day), 0);
  state.history.push({ key: "mission1", label: "Preparar revisão", date: day, xp: 250 });
  assert.equal(expedition(state, day).progress, 1);
  state.attempts.push({ date: day });
  assert.equal(awardExpedition(state, day), DAILY_REWARD);
  assert.equal(awardExpedition(state, day), 0);
  assert.equal(expedition(state, day).rewarded, true);
  assert.equal(adventure(state, day).level, 2);
  assert.equal(adventure(state, day).progress, 10);

  const next = "2026-11-28";
  assert.equal(expedition(state, next).progress, 0);
  state.history.push({ key: "focus-1", label: "Sessão de estudo concluída", date: next, xp: 60 });
  state.attempts.push({ date: next });
  assert.equal(awardExpedition(state, next), DAILY_REWARD);
  assert.equal(adventure(state, "2026-11-29").streak, 2);
  assert.equal(adventure(state, "2026-11-30").streak, 0);
  assert.equal(adventure(state, "2026-11-30").expeditions, 2);
});

import "./learning.cases.mjs";
import "./campaign.cases.mjs";

import './mastery.cases.mjs';

import "./mission-practice.cases.mjs";
import "./reader-journey.test.mjs";
