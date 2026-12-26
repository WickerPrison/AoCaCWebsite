import PageHeading from "../../components/headerComponents/pageHeading";
import StaticHeader from "../../components/headerComponents/staticHeader";
import CreateMonster from "./createMonster";
import { useState } from 'react';
import '../../components/formFields.css';
import './monsterBuilder.css';
import CreateAttack from "./createAttack";
import MyAttacks from "./myAttacks";
import MyMonsters from "./myMonsters";

const tabOptions={
    CREATE_MONSTER: "CREATE_MONSTER",
    CREATE_ATTACK: "CREATE_ATTACK",
    MY_MONSTERS: "MY_MONSTERS",
    MY_ATTACKS: "MY_ATTACKS "
}

const tabs = [
    [tabOptions.CREATE_MONSTER, "Create Monster"],
    [tabOptions.CREATE_ATTACK, "Create Attack"],
    [tabOptions.MY_MONSTERS, "My Monsters"],
    [tabOptions.MY_ATTACKS, "My Attacks"]
];

export default function MonsterBuilder(){
    let [tab, setTab] = useState(tabOptions.CREATE_MONSTER);

    function changeTab(tabOption){
        setTab(tabOption);
    }

    function renderSwitch(tabOption){
        switch(tabOption){
            case tabOptions.CREATE_MONSTER:
                return <CreateMonster/>
            case tabOptions.CREATE_ATTACK:
                return <CreateAttack/>
            case tabOptions.MY_MONSTERS:
                return <MyMonsters/>
            case tabOptions.MY_ATTACKS:
                return <MyAttacks/>
        }
    }

    return (
        <main id='monster-builder'>
            <StaticHeader/>
            <PageHeading title="Monster Builder"></PageHeading>
            <div className="page-tabs">
                {tabs.map(([option, label]) => (
                    <button key={option} className={`btn btn-page ${tab == option ? "selected" : ""}`} aria-pressed={tab == option} onClick={() => changeTab(option)}>{label}</button>
                ))}
            </div>
            {renderSwitch(tab)}
            <footer></footer>
        </main>
    )
}