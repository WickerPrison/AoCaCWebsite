// A box with a list that the player adds lines to and removes them from.
// children is a function that gets one line, a way to change it and its place in the list, and returns the fields of that line.
// Each field has its own label, which only shows on phones, because on wider screens the headings name the columns.
// actions are more controls to show after the Add button.
export default function RowList({title, headings, rowName, className, rows, setRows, blankRow, actions, children}){
    function addRow(){
        setRows([...rows, blankRow]);
    }

    // changes holds only what changed about the line, such as {name: "Rope"}
    function changeRow(index, changes){
        setRows(rows.map((row, i) => i === index ? {...row, ...changes} : row));
    }

    function removeRow(index){
        setRows(rows.filter((_, i) => i !== index));
    }

    return (
        <section className={`sheet row-list ${className}`}>
            <h2 className="sheet-cap">{title}</h2>
            {rows.length > 0 ? <div className="list-row list-headings" aria-hidden="true">
                {headings.map(heading => <span key={heading} className="sheet-label">{heading}</span>)}
            </div> : null}
            {rows.map((row, index) => (
                <div key={index} className="list-row">
                    {children(row, changes => changeRow(index, changes), index)}
                    <button type="button" className="btn btn-quiet remove-row" aria-label={`Remove ${rowName}`} onClick={() => removeRow(index)}>✕</button>
                </div>
            ))}
            <div className="list-actions">
                <button type="button" className="btn btn-quiet" onClick={addRow}>+ Add {rowName}</button>
                {actions}
            </div>
        </section>
    );
}
