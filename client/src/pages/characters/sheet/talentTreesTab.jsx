import TalentRows from '../../talentTree/talentRows';
import {talentTrees} from '../../../data/talentTrees';
import './talentTreesTab.css';

// The Talent Trees tab of the character sheet: the skills that the character's classes give, then a talent tree for each class
export default function TalentTreesTab({character, changeCharacter}){
    // Each class once, in the order they were chosen. Lines where no class was chosen have no tree.
    const trees = [...new Set(character.classes)].map(name => talentTrees.find(tree => tree.Name === name)).filter(Boolean);
    if(trees.length === 0) return null;

    // Every class in a field lists the same field skills, so any of them will do
    const fieldSkills = talentTrees.find(tree => tree.Field === character.field)?.FieldSkills;

    // The places in one class's tree of the talents that the character has
    function getSelected(className){
        return character.talents.filter(talent => talent.className === className).map(talent => talent.position);
    }

    function toggleTalent(className, position){
        const others = character.talents.filter(talent => talent.className !== className || talent.position !== position);
        const wasSelected = others.length < character.talents.length;
        changeCharacter({talents: wasSelected ? others : [...others, {className, position}]});
    }

    return (
        <>
            <section className="tab-section">
                <h2>Class Skills</h2>
                <div className="sheet class-skills">
                    <dl>
                        {fieldSkills ? <SkillList name={`${character.field} Field`} skills={fieldSkills}/> : null}
                        {trees.map(tree => <SkillList key={tree.Name} name={tree.Name} skills={tree.ClassSkills}/>)}
                    </dl>
                </div>
            </section>
            {trees.map(tree => (
                <section key={tree.Name} className="tab-section">
                    <h2>{tree.Name}</h2>
                    <TalentRows talentNames={tree.Talents} selected={getSelected(tree.Name)} toggleSelected={position => toggleTalent(tree.Name, position)}/>
                </section>
            ))}
        </>
    );
}

function SkillList({name, skills}){
    return (
        <>
            <dt>{name}</dt>
            <dd>{skills}</dd>
        </>
    );
}
