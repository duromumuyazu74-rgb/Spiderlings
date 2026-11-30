"use strict";

const scenarios = [
    ["basic", "basic.js"],
    ["buff-icons", "buff-icons.js", null, [], "browser", ["normal-helpers.js"]],
    ["boss-capture", "boss-capture.js", null, [], "browser", ["normal-helpers.js", "boss-helpers.js"]],
    ["boss-combat", "boss-combat.js", null, [], "browser", ["normal-helpers.js", "boss-helpers.js"]],
    ["boss-defeat", "boss-defeat.js", null, [], "browser", ["normal-helpers.js", "boss-helpers.js"]],
    ["attack-telegraphs", "attack-telegraphs.js", null, [], "browser", ["normal-helpers.js", "boss-helpers.js"]],
    ["escape-text-contract", "escape-text-contract.js"],
    ["wall", "wall.js"],
    ["spinner-outside", "spinner.js", "outside"],
    ["spinner-inside", "spinner.js", "inside"],
    ["capture-reload", "capture-reload.js", null, ["spinner-inside"]],
    ["spinner-art", "spinner-art.js", null, ["spinner-inside"]],
    ["webcaster", "webcaster.js", null, [], "browser", ["normal-helpers.js"]],
    ["rune-hit", "01-rune-hit.js"],
    ["target-overlay", "02-target-overlay.js", null, ["rune-hit"]],
    ["orphan-spray", "orphan-spray.js"],
    ["friendly-mage", "friendly-mage.js"],
    ["hidden-wrapping", "hidden-wrapping.js"],
    ["nest-weights", "nest-weights.js"],
    ["squad-perk", "squad-perk.js"],
    ["start-perks", "start-perks.js", null, [], "browser", ["normal-helpers.js"]],
    ["mage-body", "mage-body.js"],
    ["weapons", "weapons.js"],
    ["weapon-webbing", "weapon-webbing.js"],
    ["npc-cooperation", "npc-cooperation.js"],
    ["web-mobility", "web-mobility.js"],
    ["hunting-grounds", "hunting-grounds.js"],
    ["owned-effects", "owned-effects.js"],
    ["normal-helpers", "normal-helpers.js"],
    ...[
        "npc-cocoon-visuals",
        "weapon-charge",
        "crew-native-duties",
        "native-escape",
        "adhesion-offense",
        "adhesion-recovery",
        "spinner-work",
        "field-command",
        "field-custody",
        "field-commitments",
        "field-residency",
        "mage-rivalry",
        "field-reinforcement",
        "field-permits",
        "saved-field-guard",
        "unfinished-field-entry",
        "field-project-lifecycle",
        "hunting-objective-entry",
        "feedback-walls",
        "feedback-ui",
        "feedback-blindfolds",
        "spinner-regressions",
        "spinner-crowded-control",
        "spinner-maintenance",
        "spinner-perception",
        "web-breach",
        "wrapping-lifecycle",
        "cocoon-vigil",
        "mage-timing",
        "player-recovery",
        "persistent-recovery",
        "action-cadence",
        "population-failure",
        "floor-objective-hints",
        "normal-integration",
        "normal-visuals",
        "leash-art",
        "passage-sites",
        "debug-stairs",
        "floor-weights",
        "prison",
        "prison-homefield",
        "boss-room",
        "prison-review",
        "prison-regions",
        "prison-rivals",
        "prison-escape",
        "silk-density",
    ].map((name) => [name, `${name}.js`, null, [], "browser", ["normal-helpers.js"]]),
    ["native-locales", null, null, [], "locales"],
].map(([name, file, variant, continues = [], kind = "browser", helpers = []]) => ({
    name,
    file,
    variant,
    continues,
    helpers,
    kind,
}));

function selectScenarios(requested = []) {
    const byName = new Map(scenarios.map((scenario) => [scenario.name, scenario]));
    const selected = new Set();
    function include(name) {
        const scenario = byName.get(name);
        if (!scenario) throw new Error(`Unknown scenario: ${name}. Use --list-scenarios.`);
        if (selected.has(name)) return;
        selected.add(name);
        for (const dependency of scenario.continues) include(dependency);
    }
    for (const name of requested.length ? requested : byName.keys()) include(name);
    const checks = scenarios.filter((scenario) => selected.has(scenario.name));
    return {
        mode: requested.length ? "partial" : "full",
        requested: [...new Set(requested)],
        executed: checks.map((scenario) => scenario.name),
        total: scenarios.length,
        checks,
    };
}

function stateGroups(checks) {
    const groups = [],
        byName = new Map();
    for (const check of checks) {
        const parents = [...new Set(check.continues.map((name) => byName.get(name)))];
        if (parents.some((group) => !group)) throw new Error(`Missing continuation for ${check.name}`);
        if (parents.length > 1) throw new Error(`Continuation crosses state groups: ${check.name}`);
        const group = parents[0] || { id: check.name, checks: [], helpers: [] };
        if (!parents.length) groups.push(group);
        group.checks.push(check);
        group.helpers = [...new Set([...group.helpers, ...check.helpers])];
        byName.set(check.name, group);
    }
    return groups;
}

function parseArguments(args) {
    const options = { scenarios: [], jobs: 1 };
    for (let i = 0; i < args.length; i++) {
        if (args[i] === "--prepare-only") options.prepareOnly = true;
        else if (args[i] === "--list-scenarios") options.list = true;
        else if (
            ["--baseline", "--cache", "--package", "--scenario", "--jobs"].includes(args[i]) &&
            args[i + 1] &&
            !args[i + 1].startsWith("--")
        ) {
            const option = args[i].slice(2),
                value = args[++i];
            if (option === "jobs") {
                if (!["1", "2"].includes(value)) throw new Error("--jobs must be 1 or 2.");
                options.jobs = Number(value);
            } else if (option === "scenario") options.scenarios.push(...value.split(","));
            else options[option] = value;
        } else throw new Error(`Unknown or incomplete argument: ${args[i]}`);
    }
    if (options.prepareOnly && options.scenarios.length)
        throw new Error("--prepare-only cannot run selected scenarios.");
    options.selection = selectScenarios(options.scenarios);
    return options;
}

module.exports = { selectScenarios, stateGroups, parseArguments };
