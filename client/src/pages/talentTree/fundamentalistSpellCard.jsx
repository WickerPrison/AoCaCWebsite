import TalentCheckbox from './talentCheckbox';
import SpellRollButton from './spellRollButton';

// isKnown, toggleKnown and caster are only for the character sheet
export default function FundamentalistSpellCard({spell, isKnown = false, toggleKnown, caster}){
    return (
        <article className={`sheet innate-card ${isKnown ? "is-known" : ""}`}>
            <div className="sheet-cap">
                <h3>{toggleKnown ? <TalentCheckbox name={spell.Name} isSelected={isKnown} onSelect={toggleKnown}/> : spell.Name}</h3>
                <span className="cap-note">Stamina: {spell.Stamina}</span>
                <span className="cap-note">Polarization: +/- {spell.Polarization}</span>
            </div>
            <h4>Positive Version</h4>
            <p>{spell.Positive}</p>
            <SpellRollButton name={`${spell.Name}, Positive`} attackName={`${spell.Name} (Positive)`} difficulty={spell.PosDifficulty} stamina={spell.Stamina} caster={caster}/>
            <h4>Negative Version</h4>
            <p>{spell.Negative}</p>
            <SpellRollButton name={`${spell.Name}, Negative`} attackName={`${spell.Name} (Negative)`} difficulty={spell.NegDifficulty} stamina={spell.Stamina} caster={caster}/>
        </article>
    )
}
