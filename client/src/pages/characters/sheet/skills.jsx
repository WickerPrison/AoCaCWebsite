import NumberInput from './numberInput';
import getSkillRoll from '../../../js/skillRoll';

// The groups, their order and the two columns follow page 1 of the paper character sheet
const columns = [
    [
        {name: "Combat", skills: [["Brawl", "Br"], ["Heavy Weapons", "Br"], ["Light Weapons", "Br"], ["Ranged", "Ag"]]},
        {name: "General", skills: [
            ["Animal Handling", "Ag"], ["Athletics", "Br"], ["Cool", "Pr"], ["Coordination", "Ag"],
            ["Discipline", "Wi"], ["Medicine", "Cu/In"], ["Perception", "Cu"], ["Performance", "Pr"],
            ["Resilience", "Br"], ["Sailing", "Cu"], ["Survival", "Cu"], ["Vigilance", "Wi"]
        ]},
        {name: "Crafting", skills: [["Alchemy", "In"], ["Fabrication", "In"], ["Enchanting", "In"]]}
    ],
    [
        {name: "Knowledge", skills: [
            ["Arcana", "In"], ["Engineering", "In"], ["Linguistics", "In"], ["Lore", "In"],
            ["Nature", "Cu/In"], ["Society", "In"], ["", "In"]
        ]},
        {name: "Magic", skills: [["Innate", "Wi"], ["Scholarly", "In"]]},
        {name: "Speech", skills: [
            ["Charm", "Pr"], ["Coercion", "Br/Wi"], ["Deception", "Cu"],
            ["Insight", "Cu"], ["Leadership", "Pr"], ["Negotiation", "Pr"]
        ]},
        {name: "Covert", skills: [["Skulduggery", "Cu"], ["Stealth", "Ag"], ["Streetwise", "Cu"]]}
    ]
];

// What a skill looks like before the player fills anything in
const blankSkill = {classSkill: false, specialProficiency: false, ranks: 0, notes: ""};

export default function Skills({character, changeCharacter, openRoll}){
    // The character only has the skills with something filled in
    function getSkill(name){
        return character.skills.find(skill => skill.name === name) ?? {name, ...blankSkill};
    }

    // changes holds only what changed about the skill, such as {ranks: 2}
    function changeSkill(name, changes){
        const skill = {...getSkill(name), ...changes};
        const isFilledIn = skill.classSkill || skill.specialProficiency || skill.ranks > 0 || skill.notes;
        const otherSkills = character.skills.filter(other => other.name !== name);
        changeCharacter({skills: isFilledIn ? [...otherSkills, skill] : otherSkills});
    }

    function changeOtherSkill(changes){
        changeCharacter({otherSkill: {...character.otherSkill, ...changes}});
    }

    // skillName is the title of the roll
    function rollSkill(skillName, attribute, skill){
        openRoll(getSkillRoll(skillName, attribute, skill.ranks, character));
    }

    // A skill without a name is the blank line, where the player writes one in
    function getRow([name, attribute]){
        return name
            ? <SkillRow key={name} label={name} attribute={attribute} skill={getSkill(name)} changeSkill={changes => changeSkill(name, changes)} rollSkill={rollSkill}/>
            : <SkillRow key="other" label="Other skill" attribute={attribute} skill={character.otherSkill} changeSkill={changeOtherSkill} rollSkill={rollSkill} canRename/>;
    }

    return (
        <div className="skill-columns">
            {columns.map(groups => (
                <section key={groups[0].name} className="sheet skill-sheet" aria-label={`Skills, ${groups[0].name} to ${groups.at(-1).name}`}>
                    {groups.map(group => <SkillGroup key={group.name} name={group.name}>{group.skills.map(getRow)}</SkillGroup>)}
                </section>
            ))}
        </div>
    );
}

function SkillGroup({name, children}){
    return (
        <>
            <div className="sheet-cap skill-line">
                <h2>{name}</h2>
                <span className="cap-note">Class</span>
                <abbr className="cap-note" title="Special Proficiency">SP</abbr>
                <span className="cap-note">Ranks</span>
                <span className="cap-note skill-notes">Notes</span>
            </div>
            {children}
        </>
    );
}

function SkillRow({label, attribute, skill, changeSkill, rollSkill, canRename = false}){
    const skillName = canRename && skill.name ? skill.name : label;

    return (
        <div className="skill-line skill-row">
            <span className="skill-name">
                {canRename
                    ? <input type="text" aria-label="Name of another Knowledge skill" placeholder="Other" value={skill.name} onChange={evt => changeSkill({name: evt.target.value})}/>
                    : null}
                <button type="button" className="skill-roll" title={`Roll ${skillName}`} aria-label={`Roll ${skillName}`} onClick={() => rollSkill(skillName, attribute, skill)}>
                    {canRename ? "Roll" : label}
                </button>
                <small>({attribute})</small>
            </span>
            <input type="checkbox" className="checkbox" aria-label={`${label}: Class skill`} checked={skill.classSkill} onChange={evt => changeSkill({classSkill: evt.target.checked})}/>
            <input type="checkbox" className="checkbox" aria-label={`${label}: Special Proficiency`} checked={skill.specialProficiency} onChange={evt => changeSkill({specialProficiency: evt.target.checked})}/>
            <NumberInput name="ranks" values={skill} changeValues={changeSkill} aria-label={`${label}: ranks`}/>
            <input type="text" className="skill-notes" placeholder="Notes" aria-label={`${label}: notes`} value={skill.notes} onChange={evt => changeSkill({notes: evt.target.value})}/>
        </div>
    );
}
