const tiers = ["Metamagic", "Initiate", "Adept", "Magister", "Arcanist"];

export default function SpellEffectList({spellList, addSpellEffect}){
    // A character may not know any effects of some tiers
    const shownTiers = tiers.filter(tier => spellList[tier.toLowerCase()].length > 0);

    return (
        <div id="spell-selection">
            {shownTiers.map(tier => (
                <div className="spell-tier" key={tier}>
                    <h3>{tier}</h3>
                    <ul>
                        {spellList[tier.toLowerCase()].map(spell => (
                            <li key={spell.Name}>
                                <button className="menu-option" onClick={() => addSpellEffect(spell)}>{spell.Name}</button>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    )
}
