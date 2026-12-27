const {Schema, model} = require('mongoose');

const monsterPartDataSchema = new Schema(
    {
        hp:{
            type: Number
        },
        tempHp:{
            type: Number
        },
        id:{
            type: String
        }
    }
)


module.exports = monsterPartDataSchema;