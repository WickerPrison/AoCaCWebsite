import {defaultLocation} from './locations';

export const blankItem = {name: "", quantity: 1, encumbrance: 0, location: defaultLocation, notes: ""};

// True for a line where nothing was filled in or changed
export function isBlankItem(item){
    return Object.keys(blankItem).every(field => item[field] === blankItem[field]);
}
