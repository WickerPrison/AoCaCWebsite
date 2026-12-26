import Gold from './gold';
import Experience from './experience';

// Money, weight and experience
export default function Totals({items}){
    const totalEncumbrance = items.reduce((total, item) => total + item.quantity * item.encumbrance, 0);

    return (
        <section className="sheet totals" aria-label="Gold, encumbrance and experience">
            <Gold/>
            <div className="stat">
                <span className="sheet-label">Total Encumbrance</span>
                <span className="total-encumbrance">{totalEncumbrance}</span>
            </div>
            <label className="stat">
                <span className="sheet-label">Carrying Capacity</span>
                <span className="stat-numbers"><input type="number" min="0"/></span>
            </label>
            <Experience/>
        </section>
    );
}
