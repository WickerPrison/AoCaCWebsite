import './spellEffects.css';
import FixedHeader from '../../components/headerComponents/fixedHeader';
import PageHeading from '../../components/headerComponents/pageHeading';
import { Fragment, useEffect, useState } from 'react';
import ScholarlySpellCard from '../../components/scholarlySpellCard';
import Loading from '../../components/loading';
import Filters from '../../components/filters';
import getUrl from '../../utils/getUrl';
import {spellEffects} from '../../data/scholarlySpellEffects';

const filterArray = [
    {
        category: "Tier",
        options: ["Metamagic", "Initiate", "Adept","Magister", "Arcanist"]
    }
]

const headerEntries = [
    { link: "#Metamagic", label: "Metamagic"},
    { link: "#Initiate", label: "Initiate"},
    { link: "#Adept", label: "Adept"},
    { link: "#Magister", label: "Magister"},
    { link: "#Arcanist", label: "Arcanist"}
];

export default function SpellEffects() {
    let [spellList, setSpellList] = useState([]);
    let [spellDisplay, setSpellDisplay] = useState([]);

    useEffect(() => {
        // async function getData() {
        //     try{
        //         const response = await fetch(getUrl() + '/api/data/spelleffects', {
        //             method: 'GET',
        //             headers: { 'Content-Type': 'application/json' }
        //         })
    
        //         const data = await response.json();
                
        //         let list = [...data.metamagic, ...data.initiate, ...data.adept, ...data.magister, ...data.arcanist];

        //         setSpellList(list);
        //         setSpellDisplay(list);
        //     }
        //     catch(err){
        //         console.log(err);
        //     }
        // };
        // getData();

        let list = [...spellEffects.metamagic, ...spellEffects.initiate, ...spellEffects.adept, ...spellEffects.magister, ...spellEffects.arcanist];
        setSpellList(list);
        setSpellDisplay(list);
    }, [])
    

    if(spellList.length <= 0){
        return(
            <main id="spell-effects" className="restyled">
                <FixedHeader entries={headerEntries}/>
                <PageHeading title="Spell Effect List"/>
                <Loading/>
            </main>
        )
    }
    else{
        return (
            <main id="spell-effects" className="restyled">
                <FixedHeader entries={headerEntries}/>
                <PageHeading title="Spell Effect List"/>
                <Filters input={spellList} setOutput={setSpellDisplay} filterArray={filterArray} title="Filter"/>
                <section id="effects-table">
                    {spellDisplay.map((spell, index) => {
                        const startsTier = index == 0 || spell.Tier != spellDisplay[index - 1].Tier;
                        return (
                            <Fragment key={spell.Name}>
                                {startsTier ? <h2 className="tier-heading" id={spell.Tier}>{spell.Tier}</h2> : null}
                                <ScholarlySpellCard spell={spell}/>
                            </Fragment>
                        )
                    })}

                        {/* <h3 className="tier-heading" id="metamagics">Metamagics</h3>
                        {spellDisplay.filter((spell) => {return spell.Tier == "Metamagic"}).map((spell) => {
                            return <ScholarlySpellCard key={spell.Name} spell={spell}/>
                        })}
                        <h3 className="tier-heading" id="initiate">Initiate</h3>
                        {spellDisplay.filter((spell) => {return spell.Tier == "Initiate"}).map((spell) => {
                            return <ScholarlySpellCard key={spell.Name} spell={spell}/>
                        })}
                        <h3 className="tier-heading" id="adept">Adept</h3>
                        {spellDisplay.filter((spell) => {return spell.Tier == "Adept"}).map((spell) => {
                            return <ScholarlySpellCard key={spell.Name} spell={spell}/>
                        })}
                        <h3 className="tier-heading" id="magister">Magister</h3>
                        {spellDisplay.filter((spell) => {return spell.Tier == "Magister"}).map((spell) => {
                            return <ScholarlySpellCard key={spell.Name} spell={spell}/>
                        })}
                        <h3 className="tier-heading" id="arcanist">Arcanist</h3>
                        {spellDisplay.filter((spell) => {return spell.Tier == "Arcanist"}).map((spell) => {
                            return <ScholarlySpellCard key={spell.Name} spell={spell}/>
                        })} */}
                </section>
            </main>
        );

    }
  }