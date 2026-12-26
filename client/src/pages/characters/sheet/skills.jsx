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

export default function Skills(){
    return (
        <div className="skill-columns">
            {columns.map(groups => (
                <section key={groups[0].name} className="sheet skill-sheet" aria-label={`Skills, ${groups[0].name} to ${groups.at(-1).name}`}>
                    {groups.map(group => <SkillGroup key={group.name} group={group}/>)}
                </section>
            ))}
        </div>
    );
}

function SkillGroup({group}){
    return (
        <>
            <div className="sheet-cap skill-line">
                <h2>{group.name}</h2>
                <span className="cap-note">Class</span>
                <abbr className="cap-note" title="Special Proficiency">SP</abbr>
                <span className="cap-note">Ranks</span>
                <span className="cap-note skill-notes">Notes</span>
            </div>
            {group.skills.map(([name, attribute]) => <SkillRow key={name} name={name} attribute={attribute}/>)}
        </>
    );
}

// A skill without a name is the blank line, where the player writes one in
function SkillRow({name, attribute}){
    const label = name || "Other skill";
    return (
        <div className="skill-line skill-row">
            <span className="skill-name">
                {name || <input type="text" aria-label="Name of another Knowledge skill" placeholder="Other"/>} <small>({attribute})</small>
            </span>
            <input type="checkbox" className="checkbox" aria-label={`${label}: Class skill`}/>
            <input type="checkbox" className="checkbox" aria-label={`${label}: Special Proficiency`}/>
            <input type="number" min="0" aria-label={`${label}: ranks`}/>
            <input type="text" className="skill-notes" placeholder="Notes" aria-label={`${label}: notes`}/>
        </div>
    );
}
