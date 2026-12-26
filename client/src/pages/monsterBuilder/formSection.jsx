export default function FormSection({title, children}){
    return (
        <section className="sheet form-section">
            <div className="sheet-cap">
                <h2>{title}</h2>
            </div>
            {children}
        </section>
    )
}
