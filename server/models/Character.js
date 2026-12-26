const {Schema, model} = require('mongoose');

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
        race:{
            type: String,
            default: ""
        },
        class:{
            type: String,
            default: ""
        },
        xp:{
            type: Number,
            default: 0,
            min: 0,
            validate: {
                validator: Number.isInteger,
                message: "XP must be a whole number"
            }
        }
    }
)

const Character = model('character', characterSchema);

module.exports = Character;