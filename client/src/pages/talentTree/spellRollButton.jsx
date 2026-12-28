import getInnateRoll from '../../js/innateRoll';

// Opens the dice roller with a spell's Innate check. Shows nothing on the class pages, which have no caster, or when the spell has no check.
// A spell attack has a note instead, once its attack is on the Stats tab. attackName is only needed when it isn't the same as name.
// caster has the character and the function that opens the roller. name is the title of the roll.
// stamina is what the spell costs. The dice roller has the box that decides if it's spent.
export default function SpellRollButton({name, attackName = name, difficulty, stamina, caster}){
    const roll = caster ? getInnateRoll(name, difficulty, stamina, caster.character) : null;
    if(!roll){
        const hasAttack = caster?.character.attacks.some(({attack}) => attack.official && attack.name === attackName);
        return hasAttack ? <div className="spell-roll"><span className="spell-note">Spell attack added to Weapons</span></div> : null;
    }

    return (
        <div className="spell-roll">
            <button type="button" className="btn" aria-label={`Roll Innate Check for ${name}`} onClick={() => caster.openRoll(roll)}>Roll Innate Check</button>
        </div>
    );
}
