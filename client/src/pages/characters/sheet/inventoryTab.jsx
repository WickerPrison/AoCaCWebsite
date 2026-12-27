import WornItems from './wornItems';
import Conditions from './conditions';
import Totals from './totals';
import Notes from './notes';
import Items from './items';
import {blankItem} from './blankItem';
import './inventoryTab.css';

// The Inventory tab of the character sheet
export default function InventoryTab({character, changeField, changeCharacter}){
    // Kept here because three parts of the page use the items: the list, Worn Items and the total encumbrance
    // An empty list shows one blank line to fill in
    const items = character.items.length > 0 ? character.items : [blankItem];

    return (
        <>
            <div className="inventory-top">
                <WornItems items={items}/>
                <Conditions character={character} changeCharacter={changeCharacter}/>
            </div>
            <Totals character={character} changeCharacter={changeCharacter} items={items}/>
            <Items items={items} customLocations={character.customLocations} changeCharacter={changeCharacter}/>
            <Notes name="equipmentNotes" value={character.equipmentNotes} onChange={changeField}/>
        </>
    );
}
