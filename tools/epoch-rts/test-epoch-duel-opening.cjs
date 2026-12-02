// Purpose: Test the start-age-aware duel opening guide and starting resources. Created: 2026-12-02.
// SPDX-License-Identifier: GPL-2.0-or-later
// Guards against: a guide that tells the player to do something the start age makes impossible or
// pointless (Barracks before Stone Age, "research Iron Age" when starting in it), untranslated
// guide lines, and late-start resources that do not cover the skipped ages.
// Expected resources are hand-summed from the cost table in docs/empire-rts/age-ladder.md.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const mod = path.join(__dirname, '../../binaries/data/mods/epoch_rts');
const context = {};
vm.createContext(context);
vm.runInContext(fs.readFileSync(path.join(mod, 'globalscripts/EpochAges.js'), 'utf8'), context);
const {EpochAgeIndex, EpochOpeningGuide, EpochStartResources} = context;
const costOf = tech => JSON.parse(fs.readFileSync(
    path.join(mod, 'simulation/data/technologies', tech + '.json'), 'utf8')).cost ?? {};
const range = (start, end) => [EpochAgeIndex(start), EpochAgeIndex(end)];
const guide = (start, end) => EpochOpeningGuide(...range(start, end));
const has = (lines, fragment) => lines.some(line => line.includes(fragment));

// Resources: the default Bronze start keeps the M7.2-balanced 300/250/100/0.
const resources = start => ({...EpochStartResources(EpochAgeIndex(start), costOf)});
const base = {food: 300, wood: 250, stone: 100, metal: 0};
assert.deepEqual(resources('bronze'), base, 'bronze start unchanged');
assert.deepEqual(resources('prehistoric'), base, 'earlier starts get the base amount');
assert.deepEqual(resources('copper'), base);
assert.deepEqual(resources('iron'), {food: 700, wood: 450, stone: 100, metal: 100}, 'iron adds the Iron Age cost');
assert.deepEqual(resources('medieval'), {food: 2100, wood: 1150, stone: 300, metal: 600}, 'iron+dark+medieval');
assert.deepEqual(resources('space'), {food: 18300, wood: 9250, stone: 6600, metal: 8700}, 'every age after bronze');

// Guide for the default range still teaches the M7.3 basics and the next ages.
const bronze = guide('bronze', 'space');
assert.ok(has(bronze, 'The AI attacks after it reaches Iron Age'));
assert.ok(has(bronze, 'Build a Barracks'));
assert.ok(has(bronze, 'Iron Age:') && has(bronze, 'Dark Age:') && has(bronze, 'Middle Ages:'));
assert.ok(!has(bronze, 'Renaissance:'), 'only the next three building ages');
assert.ok(has(bronze, 'Imperial Age to Space Age'));

const prehistoric = guide('prehistoric', 'space');
assert.ok(!has(prehistoric, 'Build a Barracks'), 'no Barracks before Stone Age');
assert.ok(has(prehistoric, 'Stone Age:') && has(prehistoric, 'Copper Age:') && has(prehistoric, 'Bronze Age:'));

const iron = guide('iron', 'space');
assert.ok(has(iron, 'The AI can attack from the start'));
assert.ok(!has(iron, 'Iron Age:'), 'the start age is not offered again');
assert.ok(has(iron, 'Dark Age:'));

const early = guide('prehistoric', 'copper');
assert.ok(has(early, 'The AI attacks once it reaches the End Age'));
assert.ok(has(early, 'Copper Age:') && !has(early, 'Bronze Age:'), 'nothing after the End Age');
assert.ok(!has(early, 'Imperial Age to Space Age'));

const imperial = guide('imperial', 'space');
assert.ok(has(imperial, 'Imperial Age to Space Age') && !has(imperial, 'Renaissance:'));

const done = guide('space', 'space');
assert.ok(has(done, 'No more ages'));
assert.ok(!has(done, 'Imperial Age to Space Age'));

// Every line the guide can show must have a zh_TW translation.
const po = fs.readFileSync(path.join(mod, 'l10n/zh_TW.epoch.po'), 'utf8');
const msgids = new Set([...po.matchAll(/^msgid "(.*)"$/gm)].map(m => m[1].replace(/\\"/g, '"')));
for (let s = 0; s < context.g_EpochAges.length; ++s)
    for (let e = s; e < context.g_EpochAges.length; ++e)
        for (const line of EpochOpeningGuide(s, e))
            assert.ok(msgids.has(line), `missing zh_TW translation: ${line}`);
console.log('epoch duel opening: ok');
