export default function FundamentalistSpellCard({spell}){
    return (
        <article className="sheet innate-card">
            <div className="sheet-cap">
                <h3>{spell.Name}</h3>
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
