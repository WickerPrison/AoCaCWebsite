import Field from './field';
import NameSelect from './nameSelect';
import InnateSpellCard from '../../talentTree/innateSpellCard';
import {innateSpells} from '../../../data/innateSpells';
import {talentTrees} from '../../../data/talentTrees';

const talentName = "One With the Magicks";

// Talents are saved as a place in a class's tree, so the tree tells which talent it is.
// A class that was removed keeps its talents, but they don't count.
function hasTalent({classes, talents}){
    return talents.some(({className, position}) => {
        const tree = talentTrees.find(tree => tree.Name === className);
        return classes.includes(className) && tree?.Talents[position] === talentName;
    });
}

// The talent gives one Natural and one Developed spell from the other innate classes. Fundamentalist's spells aren't in innateSpells.
export default function OneWithTheMagicks({character, changeField, classSpells, caster}){
    if(!hasTalent(character)) return null;

    return (
        <section className="tab-section">
            <h2>{talentName}</h2>
            <div className="innate-spells">
                <SpellChoice tier="Natural" name="magicksNatural" value={character.magicksNatural} onChange={changeField} classSpells={classSpells} caster={caster}/>
                <SpellChoice tier="Developed" name="magicksDeveloped" value={character.magicksDeveloped} onChange={changeField} classSpells={classSpells} caster={caster}/>
            </div>
        </section>
    );
}

// A dropdown of the spells that the character's own classes don't have, and the card of the chosen one
function SpellChoice({tier, name, value, onChange, classSpells, caster}){
    const names = innateSpells.filter(spell => spell.Tier === tier && !classSpells.includes(spell)).map(spell => spell.Name);
    const chosen = innateSpells.find(spell => spell.Name === value);

    return (
        <div className="spell-choice">
            <Field label={`${tier} Spell`}>
                <NameSelect name={name} value={value} names={names} onChange={onChange}/>
            </Field>
            {chosen ? <InnateSpellCard spell={chosen} isKnown caster={caster}/> : null}
        </div>
    );
}
