import AttackRows from './attackRows';
import AddAttacks from './addAttacks';
import {addEntries} from '../../js/attackEntries';

// The attacks of a monster or of one of its parts, with buttons to add, change and remove them
export default function AttackList({entries, setEntries}){
    return (
        <>
            {entries.length > 0 ? (
                <div className="attack-list">
                    <AttackRows entries={entries} setEntries={setEntries}/>
                </div>
            ) : null}
            <AddAttacks onAdd={attacks => setEntries(addEntries(entries, attacks))}/>
        </>
    )
}
