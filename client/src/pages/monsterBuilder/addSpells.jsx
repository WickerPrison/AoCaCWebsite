import {spellEffects} from '../../data/scholarlySpellEffects';
import CheckField from '../../components/checkField';
import TooltipText from '../../components/tooltips/tooltipText';

const tiers = ["Metamagic", "Initiate", "Adept", "Magister", "Arcanist"];

export default function AddSpells({hasSpells, setHasSpells, spells, setSpells}){

    function toggleSpellEffect(spell){
        let temp = spells.slice();
        if(temp.includes(spell.Name)){
            temp.splice(temp.indexOf(spell.Name), 1);
        }
        else{
            temp.push(spell.Name);
        }
        setSpells(temp);
    }

    // A click on a name also opens its description. It closes again when the mouse leaves, so that it doesn't cover the other spells.
    function closeDescription(evt){
        const name = evt.currentTarget.querySelector(".tooltip-text");
        if(name.contains(document.activeElement)) document.activeElement.blur();
    }

    function clickSpell(evt, spell){
        // On a phone, a tap on the opened description only closes it
        if(evt.target.closest(".tooltip")) closeDescription(evt);
        else toggleSpellEffect(spell);
    }

    return (
        <>
            <CheckField label="Has Spells" checked={hasSpells} onChange={() => setHasSpells(!hasSpells)}/>
            {hasSpells ? (
                <div className="spell-effect-grid">
                    {tiers.map(tier => (
                        <div className="spell-tier" key={tier}>
                            <h3>{tier}</h3>
                            <ul>
                                {spellEffects[tier.toLowerCase()].map(spell => (
                                    <li key={spell.Name} className="spell-toggle" onClick={evt => clickSpell(evt, spell)} onPointerLeave={evt => { if(evt.pointerType === "mouse") closeDescription(evt); }}>
                                        <button type="button" className={`checkbox ${spells.includes(spell.Name) ? "show-check" : ""}`} aria-label={spell.Name} aria-pressed={spells.includes(spell.Name)}>{"✔"}</button>
                                        <TooltipText displayText={spell.Name} tooltipText={[
                                            `Duration: ${spell.Duration}`,
                                            `Modifier: ${spell.Modifier}`,
                                            `${spell.Description}`]}/>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            ) : null}
        </>
    )
}
