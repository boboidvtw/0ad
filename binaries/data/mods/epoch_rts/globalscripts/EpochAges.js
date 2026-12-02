// Purpose: Ordered Epoch RTS age ladder shared by simulation, GUI, game setup and AI. Created: 2026-11-25.
// SPDX-License-Identifier: GPL-2.0-or-later
// Modeled on Empire Earth's 15 epochs, plus this mod's existing Iron Age (16 in total).
// - key: short id used by the EpochStartAge / EpochEndAge game settings.
// - building: completed entity class the age requires (absent for stat-only later ages).
// - cancel: notification msgid when that building is lost before research starts.
// Names and messages are English msgids translated through l10n/zh_TW.epoch.po.
var g_EpochAges = Object.freeze([
	{ "key": "prehistoric", "tech": "phase_epoch_prehistoric", "name": "Prehistoric Age" },
	{ "key": "stone", "tech": "phase_epoch_stone", "name": "Stone Age", "building": "Storehouse", "buildingName": "Storehouse",
		"cancel": "Stone Age research cancelled: a completed Storehouse is required. Resources refunded." },
	{ "key": "copper", "tech": "phase_epoch_copper", "name": "Copper Age", "building": "Barracks", "buildingName": "Barracks",
		"cancel": "Copper Age research cancelled: a completed Barracks is required. Resources refunded." },
	{ "key": "bronze", "tech": "phase_epoch_bronze", "name": "Bronze Age", "building": "Field", "buildingName": "Field",
		"cancel": "Bronze Age research cancelled: a completed Field is required. Resources refunded." },
	{ "key": "iron", "tech": "phase_epoch_iron", "name": "Iron Age", "building": "Barracks", "buildingName": "Barracks",
		"cancel": "Iron Age research cancelled: a completed Barracks is required. Resources refunded." },
	{ "key": "dark", "tech": "phase_epoch_dark", "name": "Dark Age", "building": "Forge", "buildingName": "Forge",
		"cancel": "Dark Age research cancelled: a completed Forge is required. Resources refunded." },
	{ "key": "medieval", "tech": "phase_epoch_medieval", "name": "Middle Ages", "building": "Stable", "buildingName": "Stable",
		"cancel": "Middle Ages research cancelled: a completed Stable is required. Resources refunded." },
	{ "key": "renaissance", "tech": "phase_epoch_renaissance", "name": "Renaissance", "building": "SiegeWorkshop", "buildingName": "Siege Workshop",
		"cancel": "Renaissance research cancelled: a completed Siege Workshop is required. Resources refunded." },
	{ "key": "imperial", "tech": "phase_epoch_imperial", "name": "Imperial Age" },
	{ "key": "industrial", "tech": "phase_epoch_industrial", "name": "Industrial Age" },
	{ "key": "atomic_ww1", "tech": "phase_epoch_atomic_ww1", "name": "Atomic Age – WWI" },
	{ "key": "atomic_ww2", "tech": "phase_epoch_atomic_ww2", "name": "Atomic Age – WWII" },
	{ "key": "atomic_modern", "tech": "phase_epoch_atomic_modern", "name": "Atomic Age – Modern" },
	{ "key": "digital", "tech": "phase_epoch_digital", "name": "Digital Age" },
	{ "key": "nano", "tech": "phase_epoch_nano", "name": "Nano Age" },
	{ "key": "space", "tech": "phase_epoch_space", "name": "Space Age" }
].map(age => Object.freeze(age)));

// Default game setting values: a normal match starts in Bronze Age and may reach every age.
var g_EpochDefaultStartAge = "bronze";
var g_EpochDefaultEndAge = "space";

function EpochAgeIndex(key)
{
	return g_EpochAges.findIndex(age => age.key == key);
}

// Opening guide (Ctrl+P panel) lines per age, as English msgids translated through zh_TW.epoch.po.
// R28's tutorial panel only translates whole strings, so every line is a fixed msgid. Created: 2026-12-02.
var g_EpochAgeGuide = Object.freeze({
	"stone": "Stone Age: needs a completed Storehouse; unlocks the Barracks and Slingers.",
	"copper": "Copper Age: needs a completed Barracks; unlocks Spearmen.",
	"bronze": "Bronze Age: needs a completed Field.",
	"iron": "Iron Age: needs a completed Barracks; unlocks Iron Swordsmen and the Forge (research Forged Weapons there).",
	"dark": "Dark Age: needs a completed Forge; unlocks the Stable and Cavalry.",
	"medieval": "Middle Ages: needs a completed Stable; unlocks the Siege Workshop, Battering Rams and Knights.",
	"renaissance": "Renaissance: needs a completed Siege Workshop; unlocks Bombards."
});

/**
 * Opening guide for a duel played from the start age to the end age (indices into g_EpochAges).
 * Epoch Petra attacks from Iron Age, or from the End Age when the game ends earlier.
 * @return {string[]} msgids, one per line.
 */
function EpochOpeningGuide(start, end)
{
	const iron = EpochAgeIndex("iron");
	const lines = [
		"Goal: destroy every enemy unit and building.",
		start >= iron ? "The AI can attack from the start: build defenses early." :
			end < iron ? "The AI attacks once it reaches the End Age." :
				"The AI attacks after it reaches Iron Age.",
		"Select Pioneers and right-click trees, berries, stone or metal to gather.",
		"Population starts at 20. Each House adds 10 (50 wood). Keep building Houses."
	];
	if (start >= EpochAgeIndex("stone"))
		lines.push("Build a Barracks (150 wood, 50 stone) to train soldiers.");
	if (start == end)
		return lines.concat("No more ages: the start age is also the End Age.");
	const next = g_EpochAges.slice(start + 1, end + 1);
	const buildingAges = next.filter(age => g_EpochAgeGuide[age.key]).slice(0, 3);
	lines.push("Research the next age at the Civic Center. Each age costs more than the last.");
	for (const age of buildingAges)
		lines.push(g_EpochAgeGuide[age.key]);
	if (next.some(age => !age.building))
		lines.push("Imperial Age to Space Age need only resources; each gives a stat bonus.");
	return lines;
}

/**
 * Starting resources for a duel. Bronze and earlier keep the M7.2-balanced amounts; later starts
 * also get the cost of every age after Bronze up to the start age, so skipped ages are paid for.
 * @param {function(string): Object} costOf - technology name to its cost object.
 */
function EpochStartResources(start, costOf)
{
	const resources = { "food": 300, "wood": 250, "stone": 100, "metal": 0 };
	for (const age of g_EpochAges.slice(EpochAgeIndex(g_EpochDefaultStartAge) + 1, start + 1))
		for (const [type, amount] of Object.entries(costOf(age.tech)))
			resources[type] += amount;
	return resources;
}
