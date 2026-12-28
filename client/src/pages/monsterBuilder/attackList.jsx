import AttackDisplay from './attackDisplay';
import AddAttacks from './addAttacks';

// The attacks of a monster or of one of its parts, with buttons to add and remove them
export default function AttackList({attacks, setAttacks}){
    // A monster only has one of each attack
    function addAttacks(added){
        const isNew = attack => !attacks.some(({_id}) => _id === attack._id);
        setAttacks([...attacks, ...added.filter(isNew)]);
    }

    function removeAttack(removed){
        setAttacks(attacks.filter(attack => attack !== removed));
    }

    return (
        <>
            {attacks.length > 0 ? (
                <div className="attack-list">
                    {attacks.map(attack => <AttackDisplay key={attack._id} attack={attack} showToggle={false} onRemove={() => removeAttack(attack)}/>)}
                </div>
            ) : null}
            <AddAttacks onAdd={addAttacks}/>
        </>
    )
}
