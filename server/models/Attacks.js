const {Schema, model} = require('mongoose');

const attackSchema = new Schema(
    {
        name:{
            type: String,
            required: true
        },
        skill:{
            type: String,
            required: true
        },
        specialAttribute:{
            type: String,
            required: true
        },
        damage:{
            type: Number,
            required: true
        },
        attribute:{
            type: String,
            required: true
        },
        range:{
            type: String,
            required: true
        },
        crit:{
            type: Number,
            required: true
        },
        accurate:{
            type: Number,
            default: 0
        },
        inaccurate:{
            type: Number,
            default: 0
        },
        // What it costs to make the attack
        stamina:{
            type: Number,
            default: 0
        },
        finesse:{
            type:Boolean,
            default: false
        },
        underpowered:{
            type: Boolean,
            default: false
        },
        unwieldy:{
            type: Boolean,
            default: false
        },
        properties:{
            type: String
        },
        isWeapon:{
            type: Boolean,
            default: false
        },
        weaponParts:{
            type: [String],
            default: []
        },
        public:{
            type: Boolean,
            default: true
        },
        official:{
            type: Boolean
        },
        username:{
            type: String
        }
    }
)

// Only one public attack can have a name, but every player can have a private attack with that name too
attackSchema.index({public: 1, name: 1}, {unique: true, partialFilterExpression: {public: true}});
attackSchema.index({username: 1, name: 1}, {unique: true, partialFilterExpression: {public: false}});

const Attack = model('attack', attackSchema);

module.exports = {Attack, attackSchema};