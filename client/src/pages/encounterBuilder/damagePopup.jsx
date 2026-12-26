import './damagePopup.css';
import { useEffect, useId, useRef, useState } from 'react';
import Picker from '../../components/checklist/picker';
import CheckField from '../../components/checkField';
import { damageTypes, dealDamage, loseHp } from '../../js/damage';

function describeType({type, amount, immune, resistance, total}){
    if(immune) return `${type}: ${amount}, but immune = 0`;
    if(resistance > 0) return `${type}: ${amount} − ${resistance} resistance = ${total}`;
    if(resistance < 0) return `${type}: ${amount} + ${-resistance} weakness = ${total}`;
    return `${type}: ${amount}`;
}

function describeReduction(target, pierce, ignoreReduction, reduction){
    if(ignoreReduction) return "Damage Reduction: ignored";
    if(Number(pierce) > 0) return `Damage Reduction: ${target.damageReduction || 0}, or ${reduction} after Pierce ${pierce}`;
    return `Damage Reduction: ${reduction}`;
}

function describeResult({damage, hpBefore, hpAfter}, isSwarm){
    if(damage == 0) return `No damage gets through. HP stays at ${hpBefore}.`;
    const hpChange = `HP\u00a0${hpBefore}\u00a0→\u00a0${hpAfter}`;
    if(!isSwarm) return `${damage} damage. ${hpChange}`;
    const killed = hpBefore - hpAfter;
    return `${damage} damage kills ${killed} ${killed == 1 ? "member" : "members"}. ${hpChange}`;
}

// A box over the page for one hit on a monster or one of its parts
export default function DamagePopup({monsterData, updateMonster, onClose}){
    const {monster, parts} = monsterData;
    const [partId, setPartId] = useState("");
    const [damages, setDamages] = useState([{type: "Physical", amount: ""}]);
    const [pierce, setPierce] = useState("");
    const [ignoreReduction, setIgnoreReduction] = useState(false);
    const [wholeSwarm, setWholeSwarm] = useState(false);
    const [damageMain, setDamageMain] = useState(true);
    const firstAmount = useRef(null);
    const formId = useId();

    // The box opens with its X focused, but the damage is what gets typed first
    useEffect(() => firstAmount.current.focus(), []);

    // An empty partId is the monster itself
    const target = partId ? monster.parts.find(part => part._id == partId) : monster;
    const hp = partId ? parts.find(part => part.id == partId).hp : monsterData.hp;
    const isSwarm = !partId && monster.tier == "Swarm";
    const result = dealDamage({damages, pierce, ignoreReduction, wholeSwarm}, target, hp, isSwarm);
    // A hit on a part can take the same damage off the monster's main HP
    const mainHp = loseHp(monsterData.hp, 0);
    const mainHpAfter = loseHp(monsterData.hp, result.damage, {isSwarm: monster.tier == "Swarm"});
    const hasDamage = damages.some(({amount}) => Number(amount) > 0);
    const unusedTypes = damageTypes.filter(type => !damages.some(damage => damage.type == type));

    function updateDamage(index, field, value){
        setDamages(damages.map((damage, i) => i == index ? {...damage, [field]: value} : damage));
    }

    function submit(evt){
        evt.preventDefault();
        updateMonster(partId
            ? {...monsterData, hp: damageMain ? mainHpAfter : monsterData.hp, parts: parts.map(part => part.id == partId ? {...part, hp: result.hpAfter} : part)}
            : {...monsterData, hp: result.hpAfter});
        onClose();
    }

    return (
        <Picker title={`Damage ${monster.name}`} onClose={onClose} actions={<button type="submit" form={formId} className="btn btn-main">Submit</button>}>
            <form className="damage-form" id={formId} onSubmit={submit}>
                {monster.parts.length > 0
                ? <label className="damage-field">Target
                    <select value={partId} onChange={e => setPartId(e.target.value)}>
                        <option value="">Main body</option>
                        {monster.parts.map(part => <option key={part._id} value={part._id}>{part.name}</option>)}
                    </select>
                </label>
                : null}
                {partId ? <CheckField label="Also damage main HP" checked={damageMain} onChange={() => setDamageMain(!damageMain)}/> : null}

                {damages.map(({type, amount}, index) => (
                    <div className="damage-row" key={index}>
                        <label className="damage-field">Damage
                            <input ref={index == 0 ? firstAmount : null} type="number" min={1} required value={amount} onChange={e => updateDamage(index, "amount", e.target.value)}/>
                        </label>
                        <label className="damage-field">Type
                            <select value={type} onChange={e => updateDamage(index, "type", e.target.value)}>
                                {damageTypes.filter(option => option == type || unusedTypes.includes(option)).map(option => <option key={option}>{option}</option>)}
                            </select>
                        </label>
                        {damages.length > 1
                        ? <button type="button" className="close-button" aria-label={`Remove ${type} damage`} onClick={() => setDamages(damages.filter((_, i) => i != index))}>✕</button>
                        : null}
                    </div>
                ))}
                {unusedTypes.length > 0
                ? <button type="button" className="btn btn-quiet add-damage" onClick={() => setDamages([...damages, {type: unusedTypes[0], amount: ""}])}>+ Add Damage Type</button>
                : null}

                <div className="damage-options">
                    <label className="damage-field">Pierce
                        <input type="number" min={0} placeholder="0" value={pierce} disabled={ignoreReduction} onChange={e => setPierce(e.target.value)}/>
                    </label>
                    <div className="damage-checks">
                        <CheckField label="Ignore Damage Reduction" checked={ignoreReduction} onChange={() => setIgnoreReduction(!ignoreReduction)}/>
                        {isSwarm ? <CheckField label="Hits the whole swarm" checked={wholeSwarm} onChange={() => setWholeSwarm(!wholeSwarm)}/> : null}
                    </div>
                </div>

                {!partId && monster.customImmunities ? <p className="damage-note">Not counted here: {monster.name} also has the immunity “{monster.customImmunities}”.</p> : null}

                <div className="damage-preview" aria-live="polite">
                    {hasDamage
                    ? <>
                        {result.types.filter(({amount}) => amount > 0).map(damage => <div key={damage.type}>{describeType(damage)}</div>)}
                        <div>{describeReduction(target, pierce, ignoreReduction, result.reduction)}</div>
                        <strong>{describeResult(result, isSwarm)}</strong>
                        {partId && damageMain && result.damage > 0 ? <strong>{`Main HP\u00a0${mainHp}\u00a0→\u00a0${mainHpAfter}`}</strong> : null}
                    </>
                    : `HP ${result.hpBefore}. Enter the damage to see what it does.`}
                </div>
            </form>
        </Picker>
    )
}
