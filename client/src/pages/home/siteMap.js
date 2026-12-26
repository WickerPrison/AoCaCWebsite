import {showCharacters} from '../../utils/features';

export const resources = [
    { link: "/DiceRoller", label: "Dice Roller" },
    { link: "/MonsterManual", label: "Monster Manual" },
    { link: "/EncounterBuilder", label: "Encounter Builder" },
    { link: "/CriticalInjuries", label: "Critical Injuries" },
    { link: "/MonsterBuilder", label: "Monster Builder", loggedIn: true }
];

export const characterCreation = [
    ...(showCharacters ? [{ link: "/Characters", label: "Characters", loggedIn: true }] : []),
    { link: "/Races", label: "Races" },
    { link: "/Abilities", label: "Abilities" },
    { link: "/TalentList", label: "Talent List" }
];

export const equipment = [
    { link: "/GeneralEquipment", label: "General" },
    { link: "/ConsumableItems", label: "Consumables" },
    { link: "/Weapons", label: "Weapons" },
    { link: "/Armor", label: "Armor" },
    { link: "/MagicItems", label: "Magic Items" }
];

export const scholarly = [
    { link: "/SpellEffects", label: "Spell Effects" },
    { link: "/SpellBuilder", label: "Spell Builder" }
];

export const classes = [
    { fieldName: "Combat", classes: ["Archer", "Assassin", "Barbarian", "Duelist", "Soldier"] },
    { fieldName: "Utility", classes: ["Beastmaster", "Field Medic", "Inquisitor", "Monster Hunter", "Ranger"] },
    { fieldName: "Innate", classes: ["Channeler", "Druid", "Sage", "Shapeshifter", "Fundamentalist"] },
    { fieldName: "Scholarly", classes: ["Bard", "Battlemage", "Necromancer", "Researcher", "Wizard"] },
    { fieldName: "Speech", classes: ["Charlatan", "Commander", "Drunken Master", "Merchant", "Performer"] }
];
