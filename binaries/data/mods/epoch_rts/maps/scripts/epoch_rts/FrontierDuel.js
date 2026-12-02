// Purpose: Fixed T04 duel opening, only on this map and only on new games. Created: 2026-09-07.
// SPDX-License-Identifier: GPL-2.0-or-later
// Start/end age range of this game (same resolution as the EpochAges component). Created: 2026-12-02.
function EpochDuelRange()
{
	const settings = typeof InitAttributes == "undefined" ? undefined : InitAttributes.settings;
	return QueryPlayerIDInterface(1, IID_EpochAges).ResolveRange(settings);
}

Trigger.prototype.EpochDuelInit = function()
{
	// Later start ages also get the cost of the skipped ages (EpochStartResources).
	const range = EpochDuelRange();
	const resources = EpochStartResources(range.start, tech => TechnologyTemplates.Get(tech).cost || {});
	for (const player of [1, 2])
	{
		QueryPlayerIDInterface(player).SetResourceCounts(resources);
		QueryPlayerIDInterface(player).SetMaxPopulation(100);
		QueryPlayerIDInterface(player, IID_Diplomacy).SetEnemy(3 - player);
	}
	print("EPOCH_DUEL_INIT " + JSON.stringify({ "players": 2, "startAge": g_EpochAges[range.start].key,
		"resources": [resources.food, resources.wood, resources.stone, resources.metal], "maxPopulation": 100 }));
};
Engine.QueryInterface(SYSTEM_ENTITY, IID_Trigger).RegisterTrigger("OnInitGame", "EpochDuelInit", { "enabled": true });

// M7.3: one-page opening guide in R28's tutorial panel (Ctrl+P toggles it).
// English msgids are translated through l10n/zh_TW.epoch.po. Created: 2026-11-24.
Trigger.prototype.EpochDuelIntro = function()
{
	// 2026-12-02: lines follow the start/end age (EpochOpeningGuide in globalscripts/EpochAges.js).
	const range = EpochDuelRange();
	const instructions = EpochOpeningGuide(range.start, range.end);
	const cmpGUIInterface = Engine.QueryInterface(SYSTEM_ENTITY, IID_GuiInterface);
	cmpGUIInterface.PushNotification({
		"type": "tutorial",
		"players": [1],
		// Separate "\n" items keep each msgid identical to its po entry.
		"instructions": instructions.flatMap((item, i) => i ? ["\n", item] : [item])
	});
	// Replaces the panel footer. Literal key name: R28 zh_TW mislabels the P key in hotkey captions.
	cmpGUIInterface.PushNotification({
		"type": "tutorial",
		"players": [1],
		"warning": "Press Ctrl+P to hide or show this guide."
	});
	print("EPOCH_DUEL_INTRO " + JSON.stringify({ "startAge": g_EpochAges[range.start].key, "endAge": g_EpochAges[range.end].key, "lines": instructions.length }));
};
Engine.QueryInterface(SYSTEM_ENTITY, IID_Trigger).RegisterTrigger("OnInitGame", "EpochDuelIntro", { "enabled": true });

// Age ladder timeline in the engine log, so AI and player age-ups are observable in smoke runs.
// Created: 2026-11-25.
Trigger.prototype.EpochAgeLog = function(data)
{
	if (!data.tech.startsWith("phase_epoch_"))
		return;
	const seconds = Engine.QueryInterface(SYSTEM_ENTITY, IID_Timer).GetTime() / 1000;
	print("EPOCH_AGE " + JSON.stringify({ "player": data.player, "tech": data.tech, "seconds": seconds }) + "\n");
};
Engine.QueryInterface(SYSTEM_ENTITY, IID_Trigger).RegisterTrigger("OnResearchFinished", "EpochAgeLog", { "enabled": true });
