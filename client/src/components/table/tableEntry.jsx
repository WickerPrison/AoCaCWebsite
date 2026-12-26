import reactStringReplace from 'react-string-replace';
import TooltipText from '../tooltips/tooltipText';
import {abilities} from '../../data/abilities';
import {talents} from '../../data/talents';

export default function TableEntry({columns, description: descriptionKey, content}){
    // The sheet marks "does not apply" with a dash
    const isNone = value => /^\s*[-–]?\s*$/.test(value ?? "");
    const show = value => isNone(value) ? <span className="none">–</span> : value;

    function setUpDescription(){
        if(!content.tags || content.tags.length  == 0) return show(content[descriptionKey])
        let output = content[descriptionKey];

        for(let i = 0; i < content.tags.length; i++){
            let description;
            let linkObject;
            switch(content.tags[i].type){
                case "Abilities":
                    description = abilities.find(ability => ability.Name == content.tags[i].name).Description;
                    linkObject = {text: "Abilities Table", link: "/Abilities"};
                    break;
                case "Talents":
                    description = talents.find(talent => talent.Name == content.tags[i].name).Description;
                    linkObject = {text: "Talent List", link: "/TalentList"};
                    break;
            }
            output = reactStringReplace(output, content.tags[i].name, (match, i) => (
                <TooltipText key={match + i} displayText={match} tooltipText={description} link={linkObject}></TooltipText>
            ));
        }

        return output
    }
    
    return (
        <tr>
            <th scope="row">{content.Name}</th>
            {columns.map(c => <td key={c.property} data-label={c.label} className={`${c.number ? "number" : ""} ${isNone(content[c.property]) ? "empty" : ""}`}>{show(content[c.property])}</td>)}
            <td className="description">{setUpDescription()}</td>
        </tr>
    )
}
