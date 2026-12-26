import Gold from './gold';
import Experience from './experience';
import NumberInput from './numberInput';

// Money, weight and experience. All of it is saved, except the total encumbrance, which is added up from the items.
export default function Totals({character, changeCharacter, items}){
    const totalEncumbrance = items.reduce((total, item) => total + item.quantity * item.encumbrance, 0);

    return (
        <section className="sheet totals" aria-label="Gold, encumbrance and experience">
            <Gold character={character} changeCharacter={changeCharacter}/>
            <div className="stat">
                <span className="sheet-label">Total Encumbrance</span>
                <span className="total-encumbrance">{totalEncumbrance}</span>
            </div>
            <label className="stat">
                <span className="sheet-label">Carrying Capacity</span>
                <span className="stat-numbers"><NumberInput name="carryingCapacity" values={character} changeValues={changeCharacter}/></span>
            </label>
            <Experience character={character} changeCharacter={changeCharacter}/>
        </section>
    );
}
