import './scholarlySpellCard.css';
import {useEffect} from 'react';
import DieInput from './dieInput';

export default function ScholarlySpellCard({spell, index, updateMethods}){

    useEffect(() =>{
        if(!updateMethods) return;
        switch(spell.SpecialModifier){
            case "lock":
                updateMethods.updateEffect(index, "special", 1);
                break;
            case "languages":
                updateMethods.updateEffect(index, "special", 2);
                break;
            default:
                break;
        }
    }, [])

    const updateSpecial = value => updateMethods.updateEffect(index, "special", value);

    function edgeCaseElements(){
        switch(spell.SpecialModifier){
            case "lock":
                return <DieInput label="Difficulty of Lock" value={spell.special} onChange={updateSpecial}/>
            case "languages":
                return (
                    <label className="spell-choice">Language Rarity
                        <select value={spell.special} onChange={e => updateSpecial(e.target.value)}>
                            <option value={2}>Common</option>
                            <option value={4}>Rare</option>
                        </select>
                    </label>
                )
            case "enemyType":
                return (
                    <label className="spell-choice">Enemy Type
                        <select value={spell.special} onChange={e => updateSpecial(e.target.value)}>
                            <option value={0}>Minion</option>
                            <option value={2}>Rival</option>
                            <option value={4}>Nemesis</option>
                        </select>
                    </label>
                )
            case "unwillingTarget":
                return <DieInput label="Unwilling Targets" value={spell.special} onChange={updateSpecial}/>
        }
    }

    return (
        <article className="spell-card scholarly">
            <h4 className="spell-name">{spell.Name}</h4>
            {updateMethods ? (
                <>
                <button className="close-button" aria-label={`Remove ${spell.Name}`} onClick={() => updateMethods.removeEffect(index)}>✕</button>
                <div className="spell-controls">
                    <DieInput label="Number of Nodes" className="node-num" min={1} value={spell.nodes} onChange={value => updateMethods.updateEffect(index, "nodes", value)}/>
                    {edgeCaseElements()}
                </div>
                </>
            ):null}
            <dl className="spell-facts">
                <div>
                    <dt>Tier</dt>
                    <dd>{spell.Tier}</dd>
                </div>
                <div>
                    <dt>Duration</dt>
                    <dd>{spell.Duration}</dd>
                </div>
                <div>
                    <dt>Difficulty Modifier</dt>
                    <dd>{spell.Modifier}</dd>
                </div>
            </dl>
            <p className="spell-description">{spell.Description}</p>
        </article>
    )
}
