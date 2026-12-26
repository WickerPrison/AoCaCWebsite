import './talentTree.css';
import FixedHeader from '../../components/headerComponents/fixedHeader.jsx';
import PageHeading from '../../components/headerComponents/pageHeading.jsx';
import {talents} from '../../data/talents';
import {talentTrees} from '../../data/talentTrees.js';
import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import TalentRows from './talentRows.jsx';
import InnateSpells from './innateSpells.jsx';
import Loading from '../../components/loading.jsx';


export default function TalentTree() {
    
    let [talentList, setTalentList] = useState(talents);
    // The class comes with the link, so choosing another one from the menu or going back changes the page
    const currentClass = useLocation().state?.className ?? sessionStorage.getItem('className');
    const tree = talentTrees.find(tree => tree.Name == currentClass);

    function getTalentDescription(talentName){
        if(talentName.includes("Skill Proficiency")){
            talentName = "Skill Proficiency: ___";
        }
        else if(talentName.includes("Skill Mastery")){
            talentName = "Skill Mastery: ___";
        }
        else if(talentName.includes("Mastered Spell")){
            talentName = "Mastered Spell: ___"
        }
    
        var talent = talentList.find(function(talentEntry){
            return talentEntry.Name == talentName;
        })
        return talent.Description;
    }

    if(talentList.length === 0){
        return (
            <main id="talent-tree" className="restyled">
                <FixedHeader/>
                <PageHeading title={currentClass}/>
                <Loading/>
            </main>
        )
    }
    else{
        return ( 
            <main id="talent-tree" className="restyled">
                <FixedHeader/>
                <PageHeading title={currentClass}/>
                <h2>Class Skills</h2>
                <section className="sheet class-skills">
                    <p>When you choose a class at character creation, you gain all the class skills for both the class and the field chosen. You also gain one free rank in four of the field's listed skills, as well as one free rank in two of the class's listed skills.</p>
                    <dl>
                        <dt>{tree.Name}</dt>
                        <dd>{tree.ClassSkills}</dd>
                        <dt>{tree.Field} Field</dt>
                        <dd>{tree.FieldSkills}</dd>
                    </dl>
                </section>

                <h2>Talent Tree</h2>
                <TalentRows key={currentClass} talentNames={tree.Talents} getDescription={getTalentDescription}/>

                <InnateSpells key={"spells " + currentClass} currentClass={currentClass}/>
                <footer></footer>
            </main>
        );
    }
}