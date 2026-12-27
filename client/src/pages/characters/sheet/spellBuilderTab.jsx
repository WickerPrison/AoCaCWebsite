import SpellSteps from '../../spellBuilder/spellSteps';
import {spellEffects} from '../../../data/scholarlySpellEffects';
import getSkillRoll from '../../../js/skillRoll';

// The spell effects that the character knows, grouped by tier like spellEffects.
// Damage is there once for each damage type the character has, with the type in its name.
function getKnownEffects(known){
    const getCopies = effect => {
        const damageTypes = known.filter(entry => entry.name === effect.Name).map(entry => entry.damageType);
        return [...new Set(damageTypes)].map(type => type ? {...effect, Name: `${effect.Name} (${type})`} : effect);
    };
    return Object.fromEntries(Object.entries(spellEffects).map(([tier, effects]) => [tier, effects.flatMap(getCopies)]));
}

// Shows when the character knows at least one scholarly spell effect
export default function SpellBuilderTab({character, changeCharacter}){
    // The character only has the skills with something filled in
    const ranks = character.skills.find(skill => skill.name === "Scholarly")?.ranks ?? 0;

    return (
        <SpellSteps
            spellList={getKnownEffects(character.knownSpellEffects)}
            // The same dice as clicking Scholarly on the Stats tab
            startingDice={getSkillRoll("Scholarly", "In", ranks, character)}
            stamina={character.stamina}
            setStamina={stamina => changeCharacter({stamina})}
        />
    );
}
