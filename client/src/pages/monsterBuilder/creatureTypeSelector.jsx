import ToggleChips from './toggleChips';

const creatureTypeOptions = ["Abomination", "Animal", "Construct", "Extraplanar", "Humanoid", "Lycanthrope", "Mythic", "Undead"];

export default function CreatureTypeSelector({creatureTypes, setCreatureTypes}){

    function toggleCreatureType(type){
        let temp = creatureTypes.slice();
        if(temp.includes(type)){
            if(temp.length == 1){
                return;
            }
            temp.splice(temp.indexOf(type), 1);
        }
        else{
            temp.push(type);
        }
        setCreatureTypes(temp);
    }

    return <ToggleChips label="Creature Types" options={creatureTypeOptions} selected={creatureTypes} onToggle={toggleCreatureType}/>
}
