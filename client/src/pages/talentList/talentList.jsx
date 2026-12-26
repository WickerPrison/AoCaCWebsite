import '../../components/table/table.css'
import './talentList.css'
import {talents} from '../../data/talents';
import {useState, useEffect} from 'react';
import FixedHeader from '../../components/headerComponents/fixedHeader';
import PageHeading from '../../components/headerComponents/pageHeading';
import Loading from '../../components/loading';
import Filters, {FilterTypes} from '../../components/filters';
import { abilities } from '../../data/abilities';
import reactStringReplace from 'react-string-replace';
import TooltipText from '../../components/tooltips/tooltipText';

const filterArray =[
    {
        category: "XP Cost",
        type: FilterTypes.NUMBER_ARRAY,
        options: [5, 10, 15, 20, 25]
    }
]

export default function TalentList(){
    let [talentList, setTalentList] = useState([]);
    let [displayList, setDisplayList] = useState([]);

    useEffect(() => {
        let data = talents;
        data = getCostString(data);
        setDisplayList(data);
        setTalentList(data);
    },[])

    function getCostString(data){
        for(let i = 0; i < data.length; i++){
            let costArray = [Number(data[i].XPmin)];
            if(data[i].XPmax){
                let currentValue = Number(data[i].XPmin);
                let foundValues = false;
                while(!foundValues){
                    currentValue += 5;
                    if(currentValue <= Number(data[i].XPmax)){
                        costArray.push(currentValue);
                    }
                    else{
                        foundValues = true;
                    }
                }
            }
            data[i]["XP Cost"] = costArray;
        }
        return data;
    }

    function getXPcost(talent){
        let output = talent.XPmin;
        if(talent.XPmax){
            output += "-" + talent.XPmax;
        }
        output += " XP";
        return output;
    }

    const setUpDescription = (talent) => {
        if(!talent.tags || talent.tags.length == 0) return talent.Description;
        let output = talent.Description;

        for(let i = 0; i < talent.tags.length; i++){
            let description;
            let linkObject;
            switch(talent.tags[i].type){
                case "Abilities":
                    description = abilities.find(ability => ability.Name == talent.tags[i].name).Description;
                    linkObject = {text: "Abilities Table", link: "/Abilities"};
                    break;
                case "Talents":
                    description = talents.find(tableTalent => tableTalent.Name == talent.tags[i].name).Description;
                    linkObject = {text: "Talent List", link: "/TalentList"};
                    break;
            }
            output = reactStringReplace(output, talent.tags[i].name, (match, i) => (
                <TooltipText key={match + i} displayText={match} tooltipText={description} link={linkObject}></TooltipText>
            ));
        }
        return output;
    }

    if(talentList.length <= 0){
        return(
            <main id="talent-list" className="restyled">
                <FixedHeader/>
                <PageHeading title="Talent List"/>
                <Loading/>
            </main>
        )
    }
    else{
        return(
            <main id="talent-list" className="restyled">
                <FixedHeader/>
                <PageHeading title="Talent List"/>
                <Filters filterArray={filterArray} input={talentList} setOutput={setDisplayList} title="Filter"/>
                <section className="sheet data-table talent-table">
                    <table>
                        <thead><tr><th scope="col">Talent</th><th scope="col">XP Cost</th><th scope="col" className="number">Stacks</th><th scope="col">Description</th></tr></thead>
                        <tbody>
                            {displayList.map((talent, index) => (
                                <tr key={index}>
                                    <th scope="row">{talent.Name}</th>
                                    <td data-label="XP Cost" className="nowrap">{getXPcost(talent)}</td>
                                    <td data-label="Stacks" className="number">{talent.Stacks ? talent.Stacks : "–"}</td>
                                    <td className="description">{setUpDescription(talent)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>
            </main>
        )
    }
}