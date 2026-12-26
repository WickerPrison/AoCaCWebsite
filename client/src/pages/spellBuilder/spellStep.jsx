export default function SpellStep({title, children}){
    return (
        <section className="sheet spell-step">
            <div className="sheet-cap">
                <h2>{title}</h2>
            </div>
            {children}
        </section>
    )
}
