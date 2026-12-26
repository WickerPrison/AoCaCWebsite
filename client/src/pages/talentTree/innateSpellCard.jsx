export default function InnateSpellCard({spell}){
    return (
        <article className="sheet innate-card">
            <div className="sheet-cap">
                <h3>{spell.Name}</h3>
                <span className="cap-note">Stamina: {spell.Stamina}</span>
            </div>
            <p>{spell.Description}</p>
        </article>
    )
}
