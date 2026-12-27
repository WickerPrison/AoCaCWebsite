import TalentCheckbox from './talentCheckbox';

// isKnown and toggleKnown are only for the character sheet
export default function FundamentalistSpellCard({spell, isKnown = false, toggleKnown}){
    return (
        <article className={`sheet innate-card ${isKnown ? "is-known" : ""}`}>
            <div className="sheet-cap">
                <h3>{toggleKnown ? <TalentCheckbox name={spell.Name} isSelected={isKnown} onSelect={toggleKnown}/> : spell.Name}</h3>
                <span className="cap-note">Stamina: {spell.Stamina}</span>
                <span className="cap-note">Polarization: +/- {spell.Polarization}</span>
            </div>
            <h4>Positive Version</h4>
            <p>{spell.Positive}</p>
            <h4>Negative Version</h4>
            <p>{spell.Negative}</p>
        </article>
    )
}
