import AttackDisplay from './attackDisplay';
import AddAttacks from './addAttacks';

// The attacks of a monster or of one of its parts, and the button to change them
export default function AttackList({attacks, setAttacks}){
    return (
        <>
            {attacks.length > 0 ? (
                <div className="attack-list">
                    {attacks.map(attack => <AttackDisplay key={attack.name} attack={attack} showToggle={false}/>)}
                </div>
            ) : null}
            <AddAttacks attacks={attacks} setAttacks={setAttacks}/>
        </>
    )
}
