import {abilities} from '../data/abilities';

// Abilities whose name ends in X have that X chosen for each monster.
// The name is saved with the number in place of the X, like "Flying 10"
export function hasNumber(ability){
    return / X$/.test(ability.Name);
}

export function isValidNumber(value){
    return Number.isSafeInteger(Number(value)) && Number(value) > 0;
}

export function getAbilityName(ability){
    if(!hasNumber(ability) || !isValidNumber(ability.number)) return ability.Name;
    return ability.Name.replace(/X$/, Number(ability.number));
}

export function getAbilityDescription(ability){
    if(!hasNumber(ability) || !isValidNumber(ability.number)) return ability.Description;
    return ability.Description.replace(/\bX\b/g, Number(ability.number));
}

// Turns a saved name back into an ability. Monsters saved before numbers were added still have the plain X
export function loadAbility(savedName){
    const ability = abilities.find(ability => ability.Name == savedName);
    if(ability) return ability;

    const number = savedName.match(/\d+$/)?.[0];
    const numbered = abilities.find(ability => hasNumber(ability) && ability.Name.replace(/X$/, number) == savedName);
    return {...numbered, number};
}
