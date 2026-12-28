const {getData} = require('./seedUtils');

// The attacks that aren't weapons, such as spell attacks
async function getAttacks(){
    return await getData("Attacks");
}

module.exports = {getAttacks};
