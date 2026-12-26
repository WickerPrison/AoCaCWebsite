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
                                    <li key={spell.Name} className="spell-toggle" onClick={() => toggleSpellEffect(spell)}>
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
