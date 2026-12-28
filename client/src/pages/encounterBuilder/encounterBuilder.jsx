import '../monsterManual/monsterManual.css';
import './encounterBuilder.css';
import FixedHeader from "../../components/headerComponents/fixedHeader";
import PageHeading from "../../components/headerComponents/pageHeading";
import MonsterBlock from '../monsterManual/monsterBlock';
import Roll from "../../components/roll";
import { useEffect, useState, useRef } from 'react';
import { multipleFetch, singleFetch } from '../../js/getData';
import { RollData } from '../../js/rollDice';
import getUrl from '../../utils/getUrl';
import auth from '../../utils/auth';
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

export default function EncounterBuilder(){
    let [monsters, setMonsters] = useState([]);
    let [roll, setRoll] = useState(new RollData());
    let [showRoll, setShowRoll] = useState(false);
    let [monsterDict, setMonsterDict] = useState([]);
    let [currentMonster, setCurrentMonster] = useState([]);
    let [initEntries, setInitEntries] = useState([]);
    let [damagedId, setDamagedId] = useState(null);

    let hasLoaded = useRef(false);

    useEffect(() => {
        async function getData(){
            const response = await fetch(getUrl() + '/api/monsters/encounterBuilder',{
                method: 'GET',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization':"token " + auth.getToken()
                }
            }).catch(err => {
                console.log(err);
            })
            const data = await response.json();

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
            setMonsters(updatedMonsters);
        },
        removeMonster(id){
            const updatedMonsters = monsters.filter(monster => {
                return monster.id !== id
            })
            setMonsters(updatedMonsters);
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

    async function save(){
        let saveArray = [];
        for(let i = 0; i < monsters.length; i++){
            let newObject = {
                hp: monsters[i].hp,
                tempHp: monsters[i].tempHp,
                stamina: monsters[i].stamina,
                monster: monsters[i].monster._id,
                partsData: []
            }
            for(let j = 0; j < monsters[i].parts.length; j++){
                let newPart = {
                    hp: monsters[i].parts[j].hp,
                    tempHp: monsters[i].parts[j].tempHp,
                    id: monsters[i].parts[j].id
                }
                newObject.partsData.push(newPart);
            }
            saveArray.push(newObject);
        }

        let initiativeTracker = [];
        for(let i = 0; i < initEntries.length; i++){
            let newObject = {
                name: initEntries[i].name,
                team: initEntries[i].team,
                successes: initEntries[i].successes,
                advantage: initEntries[i].advantage,
                conquests: initEntries[i].conquests
            }
            initiativeTracker.push(newObject);
        }

        let saveObject = {
            monsters: saveArray,
            initiativeTracker: initiativeTracker
        }
        console.log(saveObject);
        const response = await fetch(getUrl() + '/api/monsters/encounterBuilder', {
            method: 'PUT',
            mode: 'cors',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization':"token " + auth.getToken()
            },
            body: JSON.stringify(saveObject)
        })

        if(response.ok){
            let res = await response.json();
            console.log(res);
        }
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
        setMonsters([...monsters, newMonster])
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
                <InitiativeTracker initEntries={initEntries} setInitEntries={setInitEntries} initData={initData}/>
                <div id="top-buttons" className="page-actions">
                    {auth.loggedIn() ? <button id="save-button" className="btn btn-page" onClick={save}>Save</button>: null }
                    {monsters.length > 0 ? <button id="clear-all" className="btn btn-page" onClick={() => setMonsters([])}>Clear All</button>: null }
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
            {showRoll ? <Roll roll={roll} fixedCard={true} update={updateRollMethods} initStuff={{initData: initData, initEntries: initEntries, setInitEntries: setInitEntries}} stamina={rollingMonster?.stamina} setStamina={rollingMonster ? setRollingStamina : undefined}/>:null}
            {damagedMonster ? <DamagePopup monsterData={damagedMonster} updateMonster={updateMethods.updateMonster} onClose={() => setDamagedId(null)}/> : null}
            <footer></footer>
        </main>
    )
}