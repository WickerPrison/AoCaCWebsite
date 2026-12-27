import TalentCheckbox from './talentCheckbox';

// isKnown and toggleKnown are only for the character sheet
export default function InnateSpellCard({spell, isKnown = false, toggleKnown}){
    return (
        <article className={`sheet innate-card ${isKnown ? "is-known" : ""}`}>
            <div className="sheet-cap">
                <h3>{toggleKnown ? <TalentCheckbox name={spell.Name} isSelected={isKnown} onSelect={toggleKnown}/> : spell.Name}</h3>
                <span className="cap-note">Stamina: {spell.Stamina}</span>
            </div>
            <p>{spell.Description}</p>
        </article>
    )
}
