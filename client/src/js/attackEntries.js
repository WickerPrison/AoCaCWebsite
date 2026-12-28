// A character's attacks are entries: {attack, mods}. Two entries can have the same attack with different mods.

export function createEntry(attack){
    return {attack, mods: []};
}

// The entries with a new one at the end for each attack, even if the character already has that attack
export function addEntries(entries, attacks){
    return [...entries, ...attacks.map(createEntry)];
}
