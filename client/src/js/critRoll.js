import {criticalInjuries} from '../data/criticalInjuries.js';

export function rollD100(){
    return Math.floor(Math.random() * 100) + 1;
}

// The injury for a d100 roll with its modifier added. The last one, Death, has no maximum.
export function getCrit(total){
    return criticalInjuries.find(injury => total <= Number(injury.d100max)) ?? criticalInjuries.at(-1);
}

// The d100 numbers that give an injury, such as "61-65". The first one starts at 1 and the last one has no end.
export function getCritRange({d100min, d100max}){
    const start = d100min === "-1" ? "1" : d100min;
    return d100max === "-1" ? `${start}+` : `${start}-${d100max}`;
}
