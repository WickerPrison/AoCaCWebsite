import Picker from '../../../components/checklist/picker';
import {spellEffects} from '../../../data/scholarlySpellEffects';

// A popup with one tier's spell effects. It stays open after adding one, because talents give several at a time.
export default function SpellEffectPicker({tier, countKnown, canAdd, addEffect, onClose}){
    function getButtonText(name){
        if(!canAdd(name)) return "✔ Added";
        return countKnown(name) > 0 ? "+ Add Another" : "+ Add";
    }

    return (
        <Picker title={`${tier} Spell Effects`} onClose={onClose}>
            <div className="picker-list">
                {spellEffects[tier.toLowerCase()].map(({Name, Duration, Modifier, Description}) => (
                    <div key={Name} className="effect-option">
                        <h3>{Name}</h3>
                        <button type="button" className="btn btn-quiet" aria-label={`Add ${Name}`} disabled={!canAdd(Name)} onClick={() => addEffect(Name)}>{getButtonText(Name)}</button>
                        <p className="effect-facts">Duration: {Duration}. Difficulty Modifier: {Modifier}</p>
                        <p>{Description}</p>
                    </div>
                ))}
            </div>
        </Picker>
    );
}
