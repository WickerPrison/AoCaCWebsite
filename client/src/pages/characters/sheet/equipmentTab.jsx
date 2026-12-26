import {useState} from 'react';
import WornItems from './wornItems';
import Conditions from './conditions';
import Totals from './totals';
import Notes from './notes';
import Items, {blankItem} from './items';
import './equipmentTab.css';

// Page 2 of the character sheet. The items and notes aren't saved yet.
export default function EquipmentTab({character, changeCharacter}){
    // Kept here because three parts of the page use the items: the list, Worn Items and the total encumbrance
    const [items, setItems] = useState([{...blankItem, id: 1}]);
    // The places that the player added to the items' Location dropdown
    const [customLocations, setCustomLocations] = useState([]);

    return (
        <>
            <div className="equipment-top">
                <WornItems items={items}/>
                <Conditions character={character} changeCharacter={changeCharacter}/>
            </div>
            <Totals character={character} changeCharacter={changeCharacter} items={items}/>
            <Items items={items} setItems={setItems} customLocations={customLocations} setCustomLocations={setCustomLocations}/>
            <Notes/>
        </>
    );
}
