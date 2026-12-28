const {getData, addProperties} = require('./seedUtils');

// The attacks that aren't weapons, such as spell attacks
async function getAttacks(){
    const attacks = await getData("Attacks");
    attacks.forEach(addProperties);
    return attacks;
}

module.exports = {getAttacks};
