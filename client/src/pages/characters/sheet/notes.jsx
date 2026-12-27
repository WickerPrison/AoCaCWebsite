// Room for anything that has no field of its own, at the end of the Stats and Inventory tabs. Everything passed in goes to the text box.
export default function Notes(props){
    return (
        <section className="sheet notes">
            <h2 className="sheet-cap">Notes</h2>
            <textarea className="large-text-input" aria-label="Notes" {...props}/>
        </section>
    );
}
