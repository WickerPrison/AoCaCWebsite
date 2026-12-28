import {useState} from 'react';
import CheckField from '../../components/checkField';
import getInnateRoll from '../../js/innateRoll';

// Opens the dice roller with a spell's Innate check. Shows nothing on the class pages, which have no caster, or when the spell has no check.
// A spell attack has a note instead, once its attack is on the Stats tab. attackName is only needed when it isn't the same as name.
// caster has the character and the function that opens the roller. name is the title of the roll.
// The box decides if rolling also spends the spell's Stamina. A spell that costs nothing has no box.
export default function SpellRollButton({name, attackName = name, difficulty, stamina, caster}){
    const [spendsStamina, setSpendsStamina] = useState(true);
    const roll = caster ? getInnateRoll(name, difficulty, caster.character) : null;
    if(!roll){
        const hasAttack = caster?.character.attacks.some(attack => attack.official && attack.name === attackName);
        return hasAttack ? <div className="spell-roll"><span className="spell-note">Spell attack added to Weapons</span></div> : null;
    }

    // The data has it as text
    const cost = Number(stamina);

    return (
        <div className="spell-roll">
            <button type="button" className="btn" aria-label={`Roll Innate Check for ${name}`} onClick={() => caster.openRoll(roll, spendsStamina ? cost : 0)}>Roll Innate Check</button>
            {cost > 0 ? <CheckField label={`Spend ${cost} Stamina`} checked={spendsStamina} onChange={() => setSpendsStamina(!spendsStamina)}/> : null}
        </div>
    );
}
