import CheckField from '../../components/checkField';
import MonsterPart from './monsterPart';

// Parts from the database need a tempId and the field names that the form uses
export function loadPart(part){
    return {
        ...part,
        specialFeatures: part.specialFeatures || "",
        weakResist: part.resistWeakArray,
        tempId: part._id
    }
}

function Part(){
    this.name = "";
    this.hp = 0;
    this.damageReduction = 0;
    this.meleeDefense = 0;
    this.rangedDefense = 0;
    this.specialFeatures = "";
    this.customImmunities = "";
    this.conditionImmunities = [];
    this.damageImmunities = [];
    this.weakResist = [];
    this.attacks = [];
    this.tempId = crypto.randomUUID();
}

export default function MultiPartSection({multiPart, setMultiPart, parts, setParts}){

    function addNewPart(){
        let newPart = new Part();
        let temp = parts.slice();
        temp.push(newPart);
        setParts(temp);
    }

    return (
        <>
            <CheckField label="Multi Part" checked={multiPart} onChange={() => setMultiPart(!multiPart)}/>
            {multiPart ? (
                <>
                    {parts.map(part => <MonsterPart key={part.tempId} setParts={setParts} thisPart={part}/>)}
                    <div className="form-actions">
                        <button type="button" className="btn" onClick={addNewPart}>+ Add Part</button>
                    </div>
                </>
            ) : null}
        </>
    )
}
