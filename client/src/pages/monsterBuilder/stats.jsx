import DieInput from '../../components/dieInput';

const statFields = [
    ["hp", "HP"],
    ["stamina", "Stamina"],
    ["dr", "DR"],
    ["meleeDef", "Melee Def"],
    ["rangedDef", "Ranged Def"],
    ["movePts", "Move. Pts."]
];

const attributes = ["Agility", "Brawn", "Cunning", "Intellect", "Presence", "Willpower"];

export default function Stats({stats, setStats}){
    
    function updateStats(field, value){
        let temp = {...stats};
        temp[field] = value;
        setStats(temp);
    }
    
    return(
        <>
            <div className="field-grid six">
                {statFields.map(([field, label]) => <DieInput key={field} label={label} value={stats[field]} onChange={value => updateStats(field, value)}/>)}
            </div>
            <div className="field-grid six">
                {attributes.map(attribute => <DieInput key={attribute} label={attribute} picture="AbilityBlank" value={stats[attribute.toLowerCase()]} onChange={value => updateStats(attribute.toLowerCase(), value)}/>)}
            </div>
        </>
    )
}
