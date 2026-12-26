import './table.css';
import TableEntry from './tableEntry';

const isNumber = value => /^[\s\d.,+–-]*$/.test(value ?? "");
// "DamageReduction" reads as "Damage Reduction"
const label = property => property.replace(/([a-z])([A-Z])/g, "$1 $2");

export default function Table({tableData, contentData, title, showTitle = true}){
    const properties = [...(tableData.column1 ?? []), ...(tableData.column2 ?? [])];
    // A property that every entry in the table shares is said once, in the heading
    const shared = (tableData.sameForAll ?? []).filter(p => contentData.every(entry => entry[p] == contentData[0][p]));
    const columns = properties.filter(p => !shared.includes(p)).map(p => ({
        property: p,
        label: label(p),
        number: contentData.every(entry => isNumber(entry[p]))
    }));
    const description = tableData.description ?? "Description";

    return (
        <section className={`sheet data-table ${columns.length > 5 ? "wide" : ""}`}>
            {showTitle ? (
                <div className="sheet-cap">
                    <h2>{title ? title : tableData.title}</h2>
                    {shared.map(p => <span key={p} className="cap-note">{label(p)}: {contentData[0][p]}</span>)}
                </div>
            ) : null}
            {tableData.explanation ? <p className="table-explanation">{tableData.explanation}</p> : null}
            <table>
                <thead>
                    <tr>
                        <th scope="col">Name</th>
                        {columns.map(c => <th key={c.property} scope="col" className={`${c.number ? "number" : ""} col-${c.property}`}>{c.label}</th>)}
                        <th scope="col">{label(description)}</th>
                    </tr>
                </thead>
                <tbody>
                    {contentData.map((entry, index) => <TableEntry key={index} columns={columns} description={description} content={entry}/>)}
                </tbody>
            </table>
        </section>
    )
}
