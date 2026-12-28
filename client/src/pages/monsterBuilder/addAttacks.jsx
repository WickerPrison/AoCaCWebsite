import Picker from '../../components/checklist/picker';
import AttackDisplay from './attackDisplay';
import { useState } from 'react';
import auth from '../../utils/auth';
import getUrl from '../../utils/getUrl';
import {allSkills, combatSkills} from '../../js/skills';
import Filters, { FilterTypes } from '../../components/filters';

const skills = allSkills.map(x => x[0]);
const combatSkillsArray = combatSkills.map(x => x[0]);
const attributes = ["None", "Agility", "Brawn", "Cunning", "Intellect", "Presence", "Willpower"];
const damageAttributes = ["None", "Agility", "Brawn", "Brawn/Agility", "Cunning", "Intellect", "Presence", "Willpower"];
const ranges = ["Engaged", "Extended", "Short", "Medium", "Long", "Extreme", "Ballistic", "Artillery"];

const filterArray = [
    {
        category: "isWeapon",
        options: ["Weapons", "Other"],
        displayName: "Attack Types",
        type: FilterTypes.BOOL
    },
    {
        category: "skill",
        displayName: "Combat Skills",
        options: combatSkillsArray,
        expandedOptions: skills
    },
    {
        category: "attribute",
        displayName: "Damage Modifier",
        options: damageAttributes
    },
    {
        category: "specialAttribute",
        displayName: "Special Attribute",
        options: attributes
    },
    {
        category: "range",
        displayName: "Range",
        options: ranges
    },
    {
        category: "official",
        displayName: "Source",
        options: ["Official", "User Created"],
        type: FilterTypes.BOOL
    }
];


const sortOptions = [
    {
        parameter: "name",
        displayName: "Name",
        type: String
    }, 
    {
        parameter: "damage", 
        displayName: "Damage",
        type: Number
    }, 
    {
        parameter: "crit", 
        displayName: "Crit Rating",
        type: Number
    }
];


// A button that opens a list of every attack to tick the ones to add. onAdd gets them when the player clicks Add.
export default function AddAttacks({onAdd}){
    const [showMenu, setShowMenu] = useState(false);
    const [allAttacks, setAllAttacks] = useState([]);
    const [displayAttacks, setDisplayAttacks] = useState([]);
    const [picked, setPicked] = useState([]);

    async function getAttacks() {
        if(showMenu) return;
        try{
            const response = await fetch(getUrl() + '/api/monsters/attacks', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': "token " + auth.getToken()
                }
            })

            const data = await response.json();

            setAllAttacks(data);
            setDisplayAttacks(data);
            setPicked([]);
            setShowMenu(true);
        }
        catch(err){
            console.log(err);
        }
    };

    function addPicked(){
        onAdd(picked);
        setShowMenu(false);
    }

    return (
        <div className="form-actions">
            <button type="button" className="btn" onClick={getAttacks}>Add Attacks</button>
            {showMenu ? 
                <Picker title="Add Attacks" onClose={() => setShowMenu(false)} actions={<button type="button" className="btn btn-main" disabled={picked.length === 0} onClick={addPicked}>Add</button>}>
                    <Filters 
                        input={allAttacks} 
                        setOutput={setDisplayAttacks} 
                        filterArray={filterArray} 
                        sortArray={sortOptions}/>
                    <div className="picker-list">
                        {displayAttacks.map(attack => <AttackDisplay key={attack._id} attack={attack} addedAttacks={picked} setAddedAttacks={setPicked}/>)}
                    </div>
                </Picker>
            :null}
        </div>
    )
}
