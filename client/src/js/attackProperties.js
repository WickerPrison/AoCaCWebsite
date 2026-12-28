// The text of an attack's properties, with what the site knows by itself put in front: first the Stamina cost,
// then the properties that the text doesn't already have. The official attacks have most of them in their text.
export default function getAttackProperties(attack){
    let text = attack.properties ?? "";
    let cost = "";
    if(attack.stamina > 0){
        cost = `Costs ${attack.stamina} Stamina`;
        // The text of some attacks starts with the cost too, so that is taken off
        text = text.replace(/^\s*costs? \d+ stamina\s*([.,]\s*|$)/i, "");
    }

    const applied = [];
    if(attack.accurate > 0) applied.push(["Accurate", attack.accurate]);
    if(attack.inaccurate > 0) applied.push(["Inaccurate", attack.inaccurate]);
    if(attack.finesse) applied.push(["Finesse"]);
    if(attack.underpowered) applied.push(["Underpowered"]);
    if(attack.unwieldy) applied.push(["Unwieldy"]);

    const missing = applied.filter(([name]) => !new RegExp(`\\b${name}\\b`, "i").test(text));
    const properties = [...missing.map(property => property.join(" ")), text].filter(Boolean).join(", ");
    return [cost, properties].filter(Boolean).join(". ");
}
