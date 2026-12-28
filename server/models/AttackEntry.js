const {Schema} = require('mongoose');

const modSchema = new Schema(
    {
        // The part that the mod is on, such as "Blade", or "Masterwork"
        slot:{
            type: String,
            required: true
        },
        // The name of a masterwork mod, or the description of any other, because those have no name
        mod:{
            type: String,
            required: true
        }
    },
    { _id: false }
);

function hasOnePerSlot(mods){
    return new Set(mods.map(({slot}) => slot)).size === mods.length;
}

// One attack that a character, a monster or a monster's part has. Two entries can link to the same attack and have different mods.
const attackEntrySchema = new Schema(
    {
        attack:{
            type: Schema.Types.ObjectId,
            ref: "attack",
            required: true
        },
        mods:{
            type: [modSchema],
            default: [],
            validate: {
                validator: hasOnePerSlot,
                message: "A weapon can only have one mod per part and one masterwork mod"
            }
        }
    },
    { _id: false }
);

module.exports = attackEntrySchema;
