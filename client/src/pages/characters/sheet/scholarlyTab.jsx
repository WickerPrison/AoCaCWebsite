import {useState} from 'react';
import ScholarlySpellCard from '../../../components/scholarlySpellCard';
import SpellEffectPicker from './spellEffectPicker';
import Field from './field';
import NameSelect from './nameSelect';
import {spellEffects} from '../../../data/scholarlySpellEffects';
import {damageTypes} from '../../../js/damage';
import './scholarlyTab.css';

const tiers = ["Metamagic", "Initiate", "Adept", "Magister", "Arcanist"];
const allEffects = Object.values(spellEffects).flat();

// The only effect that a character can have more than once, with a different damage type each time
const damage = "Damage";
const magicDamageTypes = damageTypes.filter(type => type !== "Physical" && type !== "Silver");

// Shows when the character has a class from the Scholarly Magic field. Those classes all choose from the same spell effects.
export default function ScholarlyTab({character, changeCharacter}){
    // The tier whose effects are open in the popup
    const [addingTier, setAddingTier] = useState(null);
    const known = character.knownSpellEffects;

    function setKnown(knownSpellEffects){
        changeCharacter({knownSpellEffects});
    }

    function changeDamageType(index, damageType){
        setKnown(known.map((entry, i) => i === index ? {...entry, damageType} : entry));
    }

    function countKnown(name){
        return known.filter(entry => entry.name === name).length;
    }

    function canAdd(name){
        return countKnown(name) < (name === damage ? magicDamageTypes.length : 1);
    }

    // The damage types that aren't on one of the character's other Damage cards
    function getDamageTypes(index){
        return magicDamageTypes.filter(type => !known.some((entry, i) => i !== index && entry.damageType === type));
    }

    function getCard({name, damageType}, index){
        const effect = allEffects.find(effect => effect.Name === name);
        return (
            <ScholarlySpellCard key={index} spell={effect} onRemove={() => setKnown(known.filter((_, i) => i !== index))}>
                {name === damage ? (
                    <Field label="Damage Type">
                        <NameSelect value={damageType} names={getDamageTypes(index)} onChange={evt => changeDamageType(index, evt.target.value)}/>
                    </Field>
                ) : null}
            </ScholarlySpellCard>
        );
    }

    return (
        <>
            {tiers.map(tier => {
                const names = spellEffects[tier.toLowerCase()].map(effect => effect.Name);
                return (
                    <section key={tier} className="tab-section">
                        <h2>{tier}</h2>
                        <div className="known-effects">
                            {/* index is the place in the whole list, not in this tier */}
                            {known.map((entry, index) => names.includes(entry.name) ? getCard(entry, index) : null)}
                        </div>
                        <button type="button" className="btn" aria-label={`Add ${tier} Spell Effect`} onClick={() => setAddingTier(tier)}>+ Add Spell Effect</button>
                    </section>
                );
            })}
            {addingTier ? (
                <SpellEffectPicker tier={addingTier} countKnown={countKnown} canAdd={canAdd} addEffect={name => setKnown([...known, {name, damageType: ""}])} onClose={() => setAddingTier(null)}/>
            ) : null}
        </>
    );
}
