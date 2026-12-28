import { useEffect, useState } from 'react';
import InnateSpellCard from './innateSpellCard';
import FundamentalistSpellCard from './fundamentalistSpellCard';
import getUrl from '../../utils/getUrl';
import {innateSpells} from '../../data/innateSpells';
import {fundamentalistSpells} from '../../data/fundamentalist';

const innateClasses = ["Channeler", "Cultist", "Druid", "Sage", "Shapeshifter"];

export default function InnateSpells({currentClass}) {
    let [spells, setSpells] = useState([]);

    useEffect(() => {
        // async function getData(){
        //     try{
        //         const response = await fetch(getUrl() + '/api/data/innatespells/' + currentClass, {
        //             method: 'GET',
        //             headers: { 'Content-Type': 'application/json' }
        //         })
    
        //         const data = await response.json();
        //         setSpells(data);
        //     }
        //     catch(err){
        //         console.log(err);
        //     }
        // }
        // getData();
        let data;
        if(currentClass == "Fundamentalist"){
            data = fundamentalistSpells;
        }
        else{
            data = innateSpells.filter((spell) => {return spell.Classes.includes(currentClass)});
        }
        setSpells(data);
    }, [])

    const innateClass = () =>{
        const hasMastered = spells.some((spell) => {return spell.Tier == "Mastered"});
        return (
            <div>
                <h2>Natural Spells</h2>
                <section id="natural-spells" className="innate-spells">
                    {spells.filter((spell) => {return spell.Tier == "Natural"}).map((result, index) => {
                        return <InnateSpellCard key={index} spell={result}/>
                    })}
                </section>
                <h2>Developed Spells</h2>
                <section id="developed-spells" className="innate-spells">
                    {spells.filter((spell) => {return spell.Tier == "Developed"}).map((result, index) => {
                        return <InnateSpellCard key={index} spell={result}/>
                    })}
                </section>
                {hasMastered ? (
                    <>
                        <h2>Mastered Spell</h2>
                        <section id="mastered-spell" className="innate-spells">
                            {spells.filter((spell) => {return spell.Tier == "Mastered"}).map((result, index) => {
                                return <InnateSpellCard key={index} spell={result}/>
                            })}
                        </section>
                    </>
                ) : null}
            </div>
        );
    }

    const fundamentalistClass = () =>{
        return (
            <div>
                <h2>Laws</h2>
                <section id="natural-spells" className="innate-spells">
                    {spells.filter((spell) => {return spell.Tier == "Law"}).map((result, index) => {
                        return <FundamentalistSpellCard key={index} spell={result}/>
                    })}
                </section>
                <h2>Theories</h2>
                <section id="developed-spells" className="innate-spells">
                    {spells.filter((spell) => {return spell.Tier == "Theories"}).map((result, index) => {
                        return <FundamentalistSpellCard key={index} spell={result}/>
                    })}
                </section>
                <h2>Hypothesis</h2>
                <section id="mastered-spell" className="innate-spells">
                    {spells.filter((spell) => {return spell.Tier == "Hypothesis"}).map((result, index) => {
                        return <FundamentalistSpellCard key={index} spell={result}/>
                    })}
                </section>
      

            </div>
        );
    }
    
    if(innateClasses.includes(currentClass)){
        return innateClass();
    }
    else if(currentClass == "Fundamentalist"){
        return fundamentalistClass();
    }
    else return null;
}