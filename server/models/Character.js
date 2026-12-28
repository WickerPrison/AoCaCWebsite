const {Schema, model} = require('mongoose');
const attackEntrySchema = require('./AttackEntry');

// The rules for a number on the character sheet: it starts at 0, is whole and is never below 0
function wholeNumber(label){
    return {
        type: Number,
        default: 0,
        min: 0,
        validate: {
            validator: Number.isInteger,
            message: `${label} must be a whole number`
        }
    };
}

// The same rules, but it starts out empty and can stay that way
function optionalWholeNumber(label){
    return {
        ...wholeNumber(label),
        default: null,
        validate: {
            validator: value => value === null || Number.isInteger(value),
            message: `${label} must be a whole number`
        }
    };
}

// One line of the skills on the sheet
const skillSchema = new Schema(
    {
        name:{
            type: String,
            default: "",
            trim: true
        },
        classSkill:{
            type: Boolean,
            default: false
        },
        specialProficiency:{
            type: Boolean,
            default: false
        },
        ranks: wholeNumber("Ranks"),
        notes:{
            type: String,
            default: ""
        }
    },
    { _id: false }
);

// Above 0 is a resistance and below 0 is a weakness
const resistWeakSchema = new Schema(
    {
        name:{
            type: String,
            required: true
        },
        value:{
            type: Number,
            default: 0,
            validate: {
                validator: Number.isInteger,
                message: "Resistances and weaknesses must be whole numbers"
            }
        }
    },
    { _id: false }
);

// A condition, disease or level of exhaustion. The duration is text, such as "2 days" or "Until cured".
const conditionSchema = new Schema(
    {
        duration:{
            type: String,
            default: ""
        },
        description:{
            type: String,
            default: ""
        }
    },
    { _id: false }
);

// One line of the items on the sheet
const itemSchema = new Schema(
    {
        name:{
            type: String,
            default: ""
        },
        quantity: {...wholeNumber("Quantity"), default: 1},
        // Of one, not of the whole quantity
        encumbrance: wholeNumber("Encumbrance"),
        // Carried, a slot on the body such as Head, or one of the character's custom locations
        location:{
            type: String,
            default: "Carried"
        },
        notes:{
            type: String,
            default: ""
        }
    },
    { _id: false }
);

// One talent that the character has. A tree can hold the same talent more than once, so its place tells them apart:
// 0 is the first talent of the first row, 4 is the first of the second row.
const talentSchema = new Schema(
    {
        className:{
            type: String,
            required: true
        },
        position: wholeNumber("Position")
    },
    { _id: false }
);

// One spell effect that the character can use in scholarly spells. Only Damage has a damage type, and it's blank until chosen.
const spellEffectSchema = new Schema(
    {
        name:{
            type: String,
            required: true
        },
        damageType:{
            type: String,
            default: ""
        }
    },
    { _id: false }
);

const characterSchema = new Schema(
    {
        owner:{
            type: Schema.Types.ObjectId,
            ref: "user",
            required: true,
            index: true
        },
        name:{
            type: String,
            default: "New Character",
            trim: true,
            required: true
        },
        playerName:{
            type: String,
            default: "",
            trim: true
        },
        race:{
            type: String,
            default: ""
        },
        // In the order they were chosen. The first one decides the field.
        classes:{
            type: [String],
            default: []
        },
        field:{
            type: String,
            default: ""
        },
        // All the experience the character ever earned, and how much of it is left to spend
        xp: wholeNumber("Total Earned Experience"),
        availableXp: wholeNumber("Available Experience"),

        agility: wholeNumber("Agility"),
        brawn: wholeNumber("Brawn"),
        cunning: wholeNumber("Cunning"),
        intellect: wholeNumber("Intellect"),
        presence: wholeNumber("Presence"),
        willpower: wholeNumber("Willpower"),
        meleeDefense: wholeNumber("Melee Defense"),
        rangedDefense: wholeNumber("Ranged Defense"),

        // hp and stamina are what the character has left. On a monster they are the maximum.
        hp: wholeNumber("Hit Points"),
        maxHp: wholeNumber("Maximum Hit Points"),
        temporaryHp: optionalWholeNumber("Temporary HP"),
        stamina: wholeNumber("Stamina"),
        maxStamina: wholeNumber("Maximum Stamina"),
        movementPoints: wholeNumber("Movement Points"),
        healingResistance: wholeNumber("Healing Resistance"),
        damageReduction: wholeNumber("Damage Reduction"),

        // A resource that only some characters have, such as Devotion. Everyone else leaves it empty.
        customName:{
            type: String,
            default: "",
            trim: true
        },
        customValue: optionalWholeNumber("The custom value"),
        customMax: optionalWholeNumber("The custom maximum"),

        // Only the skills that the player has filled in
        skills:{
            type: [skillSchema],
            default: []
        },
        // The blank Knowledge line, where the player types the skill's name
        otherSkill:{
            type: skillSchema,
            default: () => ({})
        },

        // The same names as on a monster, so that the same code can read both
        conditionImmunities:{
            type: [String],
            default: []
        },
        damageImmunities:{
            type: [String],
            default: []
        },
        customImmunities:{
            type: String,
            default: ""
        },
        resistWeakArray:{
            type: [resistWeakSchema],
            default: []
        },

        // Links to attacks in the database, both standard weapons and custom ones, each with its own mods
        attacks:{
            type: [attackEntrySchema],
            default: []
        },

        // Only the names, because the severity and effects are in the critical injuries table.
        // The same injury can be in the list more than once.
        criticalInjuries:{
            type: [String],
            default: []
        },
        // Always added to the d100 when the character gets a critical injury. It can be negative, such as -10 for Durable.
        permanentInjuryModifier:{
            type: Number,
            default: 0,
            validate: {
                validator: Number.isInteger,
                message: "Permanent Modifiers must be a whole number"
            }
        },
        conditions:{
            type: [conditionSchema],
            default: []
        },

        gold: wholeNumber("Gold"),
        carryingCapacity: wholeNumber("Carrying Capacity"),
        items:{
            type: [itemSchema],
            default: []
        },
        // The places that the player added to the items' Location dropdown, such as Backpack
        customLocations:{
            type: [String],
            default: []
        },

        // The talents selected in the talent trees, from all of the character's classes
        talents:{
            type: [talentSchema],
            default: []
        },

        // The names of the innate spells that the character knows, from all of their classes
        knownInnateSpells:{
            type: [String],
            default: []
        },

        // The two spells from other classes that the talent One With the Magicks gives
        magicksNatural:{
            type: String,
            default: ""
        },
        magicksDeveloped:{
            type: String,
            default: ""
        },

        // Damage can be in the list more than once, with a different damage type each time
        knownSpellEffects:{
            type: [spellEffectSchema],
            default: []
        },

        // The Notes box at the end of each tab of the sheet
        characterNotes:{
            type: String,
            default: ""
        },
        equipmentNotes:{
            type: String,
            default: ""
        }
    }
)

const Character = model('character', characterSchema);

module.exports = Character;