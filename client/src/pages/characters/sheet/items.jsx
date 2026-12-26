import {useState} from 'react';
import Field from './field';
import LocationPicker from './locationPicker';
import NumberInput from './numberInput';
import RowList from './rowList';
import {defaultLocation, slots} from './locations';

const headings = ["Item Name", "Qty", "Enc", "Total", "Location", "Description / Notes"];

export const blankItem = {name: "", quantity: 1, encumbrance: 0, location: defaultLocation, notes: ""};

// The dropdown's last option, which opens the popup. It's blank because no location can have that name.
const addOption = "";

// Everything the character owns. Enc is the encumbrance of one, and Total is that times the quantity.
export default function Items({items, setItems, customLocations, setCustomLocations}){
    // The id of the item whose dropdown opened the popup, or null while the popup is closed
    const [pickingFor, setPickingFor] = useState(null);

    // The item that the location was added for goes there right away
    function addLocation(location){
        setCustomLocations([...customLocations, location]);
        setItems(items.map(item => item.id === pickingFor ? {...item, location} : item));
    }

    // Whatever was in the location becomes Carried
    function removeLocation(location){
        setCustomLocations(customLocations.filter(other => other !== location));
        setItems(items.map(item => item.location === location ? {...item, location: defaultLocation} : item));
    }

    return (
        <>
            <RowList title="Items" headings={headings} rowName="Item" className="item-list" rows={items} setRows={setItems} blankRow={blankItem}>
                {(item, changeItem) => (
                    <>
                        <Field label="Item Name" className="item-name" value={item.name} onChange={evt => changeItem({name: evt.target.value})}/>
                        <Field label="Qty"><NumberInput name="quantity" values={item} changeValues={changeItem}/></Field>
                        <Field label="Enc"><NumberInput name="encumbrance" values={item} changeValues={changeItem}/></Field>
                        <div className="sheet-field">
                            <span className="sheet-label">Total</span>
                            <span className="item-total">{item.quantity * item.encumbrance}</span>
                        </div>
                        <Field label="Location" className="item-location">
                            <LocationSelect item={item} items={items} customLocations={customLocations} changeItem={changeItem} openPicker={() => setPickingFor(item.id)}/>
                        </Field>
                        <Field label="Description / Notes" className="item-notes">
                            <textarea className="large-text-input" rows="1" value={item.notes} onChange={evt => changeItem({notes: evt.target.value})}/>
                        </Field>
                    </>
                )}
            </RowList>
            {pickingFor !== null ? <LocationPicker customLocations={customLocations} addLocation={addLocation} removeLocation={removeLocation} onClose={() => setPickingFor(null)}/> : null}
        </>
    );
}

// A slot that another item is in can't be chosen, so each slot only ever has one item
function LocationSelect({item, items, customLocations, changeItem, openPicker}){
    function isTaken(slot){
        return items.some(other => other.id !== item.id && other.location === slot);
    }

    function changeLocation(evt){
        if(evt.target.value === addOption) openPicker();
        else changeItem({location: evt.target.value});
    }

    return (
        <select value={item.location} onChange={changeLocation}>
            {[defaultLocation, ...customLocations].map(location => <option key={location}>{location}</option>)}
            <optgroup label="Worn">
                {slots.map(slot => <option key={slot} value={slot} disabled={isTaken(slot)}>{slot}{isTaken(slot) ? " (taken)" : ""}</option>)}
            </optgroup>
            <option value={addOption}>+ Custom Location</option>
        </select>
    );
}
