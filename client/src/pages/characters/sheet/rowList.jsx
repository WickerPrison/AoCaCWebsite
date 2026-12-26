// A box with a list that the player adds lines to and removes them from.
// children is a function that gets one line and a way to change it, and returns the fields of that line.
// Each field has its own label, which only shows on phones, because on wider screens the headings name the columns.
export default function RowList({title, headings, rowName, className, rows, setRows, blankRow, children}){
    function addRow(){
        // The id lets React tell the lines apart
        const id = Math.max(0, ...rows.map(row => row.id)) + 1;
        setRows([...rows, {...blankRow, id}]);
    }

    // changes holds only what changed about the line, such as {name: "Rope"}
    function changeRow(id, changes){
        setRows(rows.map(row => row.id === id ? {...row, ...changes} : row));
    }

    function removeRow(id){
        setRows(rows.filter(row => row.id !== id));
    }

    return (
        <section className={`sheet row-list ${className}`}>
            <h2 className="sheet-cap">{title}</h2>
            <div className="list-row list-headings" aria-hidden="true">
                {headings.map(heading => <span key={heading} className="sheet-label">{heading}</span>)}
            </div>
            {rows.map(row => (
                <div key={row.id} className="list-row">
                    {children(row, changes => changeRow(row.id, changes))}
                    <button type="button" className="btn btn-quiet remove-row" aria-label={`Remove ${rowName}`} onClick={() => removeRow(row.id)}>✕</button>
                </div>
            ))}
            <div className="list-actions">
                <button type="button" className="btn btn-quiet" onClick={addRow}>+ Add {rowName}</button>
            </div>
        </section>
    );
}
