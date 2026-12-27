import TalentCheckbox from './talentCheckbox';
import SpellRollButton from './spellRollButton';

// isKnown, toggleKnown and caster are only for the character sheet
export default function InnateSpellCard({spell, isKnown = false, toggleKnown, caster}){
    return (
        <article className={`sheet innate-card ${isKnown ? "is-known" : ""}`}>
            <div className="sheet-cap">
                <h3>{toggleKnown ? <TalentCheckbox name={spell.Name} isSelected={isKnown} onSelect={toggleKnown}/> : spell.Name}</h3>
                <span className="cap-note">Stamina: {spell.Stamina}</span>
            </div>
            <p>{spell.Description}</p>
            <SpellRollButton name={spell.Name} difficulty={spell.Difficulty} stamina={spell.Stamina} caster={caster}/>
        </article>
    )
}
