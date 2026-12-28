import '../monsterManual/monsterManual.css';
import './encounterBuilder.css';
import FixedHeader from "../../components/headerComponents/fixedHeader";
import PageHeading from "../../components/headerComponents/pageHeading";
import MonsterBlock from '../monsterManual/monsterBlock';
import Roll from "../../components/roll";
import { useEffect, useState } from 'react';
import { RollData } from '../../js/rollDice';
import AutoSaveStatus from '../../components/autoSaveStatus';
import auth from '../../utils/auth';
import apiRequest from '../../utils/apiRequest';
import useAutoSave from '../../utils/useAutoSave';
import InitiativeTracker from './initiativeTracker';
import DamagePopup from './damagePopup';

function initData(){
    this.name = "";
    this.team = "";
    this.successes = 0;
    this.advantage = 0;
    this.conquests = 0;
    this.id = crypto.randomUUID();
}

function MonsterData(){
    this.id;
    this.monster;
    this.hp;
    this.tempHp;
    this.stamina;
    this.parts;
}

function MonsterPartData(){
    this.id;
    this.hp;
    this.tempHp;
}

function sendEncounter(changes){
    return apiRequest('PUT', '/api/monsters/encounterBuilder', changes);
}

// Only what the encounter keeps about a monster. The rest is loaded from the monster itself.
function getSavedMonster({monster, hp, tempHp, stamina, parts}){
    return {
        hp,
        tempHp,
        stamina,
        monster: monster._id,
        partsData: parts.map(({id, hp, tempHp}) => ({id, hp, tempHp}))
    };
}

function getSavedEntry({name, team, successes, advantage, conquests}){
    return {name, team, successes, advantage, conquests};
}

export default function EncounterBuilder(){
    let [monsters, setMonsters] = useState([]);
    let [roll, setRoll] = useState(new RollData());
    let [showRoll, setShowRoll] = useState(false);
    let [monsterDict, setMonsterDict] = useState([]);
    let [currentMonster, setCurrentMonster] = useState([]);
    let [initEntries, setInitEntries] = useState([]);
    let [damagedId, setDamagedId] = useState(null);

    // Checked once, so that the save status is still there to say when the login has expired
    let [loggedIn] = useState(() => auth.loggedIn());
    let [loadError, setLoadError] = useState("");
    // Only once the saved encounter is on the page, because saving replaces it
    let [canSave, setCanSave] = useState(false);
    const autoSave = useAutoSave(sendEncounter);

    useEffect(() => {
        async function getData(){
            const {data, error} = await apiRequest('GET', '/api/monsters/encounterBuilder');
            if(error){
                setLoadError(error);
                return;
            }

            if(data.encounterData){
                let loadedMonsters = [];
                for(let i = 0; i < data.encounterData.length; i++){
                    let monster = data.monsters.find(monster => {
                        return monster._id == data.encounterData[i].monster;
                    });
                    // The monster may have been deleted or made private since the encounter was saved
                    if(!monster) continue;
                    let newMonster = new MonsterData();
                    newMonster.id = crypto.randomUUID();
                    newMonster.monster = monster;
                    newMonster.hp = data.encounterData[i].hp;
                    newMonster.tempHp = data.encounterData[i].tempHp;
                    newMonster.stamina = data.encounterData[i].stamina;
                    newMonster.parts = [];
                    // The monster's parts may have changed since the encounter was saved
                    let monsterParts = monster.parts;
                    for(let j = 0; j < monsterParts.length; j++){
                        let savedPart = data.encounterData[i].partsData.find(part => part.id == monsterParts[j]._id);
                        let part = new MonsterPartData();
                        part.id = monsterParts[j]._id;
                        part.hp = savedPart ? savedPart.hp : monsterParts[j].hp;
                        part.tempHp = savedPart?.tempHp;
                        newMonster.parts.push(part);
                    }
                    loadedMonsters.push(newMonster);
                }
                setMonsters(loadedMonsters);
            }

            setMonsterDict(data.monsters);
            if(data.initiativeTracker){
                let loadInitData = data.initiativeTracker.map(entry => {
                    let newInitData = new initData();
                    newInitData.name = entry.name;
                    newInitData.team = entry.team;
                    newInitData. successes = entry.successes;
                    newInitData.advantage = entry.advantage;
                    newInitData.conquests = entry.conquests;
                    return newInitData;
                });
                setInitEntries(loadInitData);
            }
            // Visitors get the monsters without an encounter
            setCanSave(Boolean(data.encounterData));
        }
        getData();
    }, [])

    const updateMethods = {
        setRoll,
        setShowRoll,
        openDamage: setDamagedId,
        updateMonster(newMonster){
            const updatedMonsters = monsters.map(m => {
                if(m.id == newMonster.id){
                    m = newMonster;
                }
                return m;
            });
            changeMonsters(updatedMonsters);
        },
        removeMonster(id){
            const updatedMonsters = monsters.filter(monster => {
                return monster.id !== id
            })
            changeMonsters(updatedMonsters);
        }
    }

    const updateRollMethods ={
        updateRoll(newRoll){
            setRoll(newRoll);
        },
        removeRoll(){
            setShowRoll(false);
        }
    }

    // Every change to the monsters or the initiative goes through one of these two, so that all of them are saved
    function changeMonsters(newMonsters){
        setMonsters(newMonsters);
        if(canSave) autoSave.save({monsters: newMonsters.map(getSavedMonster)});
    }

    function changeInitEntries(newEntries){
        setInitEntries(newEntries);
        if(canSave) autoSave.save({initiativeTracker: newEntries.map(getSavedEntry)});
    }

    function clearAll(){
        if(confirm("Are you sure you want to remove every monster from this encounter?")) changeMonsters([]);
    }

    const addNewMonster = (name) => {
        let monster = monsterDict.find((monster) => {
            return monster.name == name;
        })
        if(!monster) {
            console.log("Monster not found");
            return;
        } 

        let newMonster = new MonsterData();
        newMonster.id = crypto.randomUUID();
        newMonster.monster = monster;
        newMonster.hp = monster.hp;
        newMonster.stamina = monster.stamina;
        newMonster.parts = [];
        for(let i = 0; i < monster.parts.length; i++){
            let newPart = new MonsterPartData();
            newPart.id = monster.parts[i]._id;
            newPart.hp = monster.parts[i].hp;
            newMonster.parts.push(newPart);
        }
        changeMonsters([...monsters, newMonster]);
    }

    // The monster whose attack is in the dice roller
    const rollingMonster = monsters.find(monster => monster.id == roll.monsterId);

    function setRollingStamina(stamina){
        updateMethods.updateMonster({...rollingMonster, stamina});
    }

    const damagedMonster = monsters.find(monster => monster.id == damagedId);

    return (
        <main className='monster-manual encounter-builder'>
            <FixedHeader/>
            <PageHeading title="Encounter Builder"/>
            <div id="encounter">
                <InitiativeTracker initEntries={initEntries} setInitEntries={changeInitEntries} initData={initData}/>
                <div id="top-buttons" className="page-actions">
                    {monsters.length > 0 ? <button id="clear-all" className="btn btn-page" onClick={clearAll}>Clear All</button>: null }
                    {loggedIn ? <AutoSaveStatus autoSave={autoSave} problem={loadError && `Your encounter didn't load, so changes aren't being saved. ${loadError}`}/> : null}
                </div>

                <section id="monster-list">
                    {monsters.map((monsterData, index) => {
                        return <MonsterBlock key={index} monster={monsterData.monster} updateMethods={updateMethods} monsterData={monsterData}/>
                    })}
                </section>

                <div id="new-monster">
                    <input id="new-monster-input" list="monster-autocomplete" type="text" aria-label="Monster to add" placeholder="Monster name" value={currentMonster} onChange={(e) => setCurrentMonster(e.target.value)}/>
                    <datalist id="monster-autocomplete">
                        {monsterDict.map((monster) => {
                            return <option key={monster.name} value={monster.name}/>
                        })}
                    </datalist>
                    <button id="add-monster" className="btn" onClick={() => addNewMonster(currentMonster)}>+ Add Monster</button>
                </div>
            </div>
            {showRoll ? <Roll roll={roll} fixedCard={true} update={updateRollMethods} initStuff={{initData: initData, initEntries: initEntries, setInitEntries: changeInitEntries}} stamina={rollingMonster?.stamina} setStamina={rollingMonster ? setRollingStamina : undefined}/>:null}
            {damagedMonster ? <DamagePopup monsterData={damagedMonster} updateMonster={updateMethods.updateMonster} onClose={() => setDamagedId(null)}/> : null}
            <footer></footer>
        </main>
    )
}