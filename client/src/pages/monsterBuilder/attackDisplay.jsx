import './attackDisplay.css';
import getAttackProperties from '../../js/attackProperties';
import CheckField from '../../components/checkField';
import DamageToggle from '../../components/damageToggle';
import OfficialIcon from '../../components/officialIcon';

export default function  AttackDisplay({attack, addedAttacks, setAddedAttacks, showToggle=true, editButton=false, setEdit, onRoll, attacker, modsText = "", onEditMods, onRemove}){

    function isAdded(){
        return addedAttacks.findIndex(x => x._id == attack._id) >= 0
    }

    function toggleAttack(){
        let index = addedAttacks.findIndex(x => x._id == attack._id);
        let temp = addedAttacks.slice();
        if(index >= 0){
            temp.splice(index, 1);
        }
        else{
            temp.push(attack);
        }
        setAddedAttacks(temp);
    }

    // Only the character sheet passes onRoll and attacker. They make the name a button and add up the damage.
    const text = onRoll
        ? <button type="button" className="attack-roll" title={`Roll ${attack.name}`} onClick={onRoll}>{attack.name}</button>
        : attack.name;
    const name = <>{attack.official ? <OfficialIcon/> : null} {text}</>;

    const properties = getAttackProperties(attack);

    return (
        <div className="attack-row">
            <div className="attack-name">
                {showToggle ? <CheckField label={name} checked={isAdded()} onChange={toggleAttack}/> : name}
            </div>
            <dl className="attack-facts">
                <div><dt>Skill</dt><dd>{attack.skill}</dd></div>
                <div><dt>Damage</dt><dd>
                    {attacker
                        ? <DamageToggle attack={attack} attacker={attacker}/>
                        : <>{attack.damage}{attack.attribute != "None" ? ` + ${attack.attribute}` : null}</>}
                </dd></div>
                <div><dt>Range</dt><dd>{attack.range}</dd></div>
                <div><dt>Crit</dt><dd>{attack.crit}</dd></div>
                {attack.specialAttribute != "None" ? <div className="special-attribute"><dt>Special Attribute</dt><dd>{attack.specialAttribute}</dd></div> : null}
            </dl>
            {properties ? <div className="properties">{properties}</div> : null}
            {modsText ? <div className="properties">Mods: {modsText}</div> : null}
            {onEditMods || onRemove ? (
                <div className="edit-button">
                    {onEditMods ? <button type="button" className="btn btn-quiet" aria-label={`Mods for ${attack.name}`} onClick={onEditMods}>Mods</button> : null}
                    {onRemove ? <button type="button" className="btn btn-quiet" aria-label={`Remove ${attack.name}`} onClick={onRemove}>✕</button> : null}
                </div>
            ) : null}
            {editButton ? <button type="button" className="btn btn-quiet edit-button" aria-label={`Edit ${attack.name}`} onClick={() => setEdit(attack)}>Edit</button> : null}
        </div>
    )
}
