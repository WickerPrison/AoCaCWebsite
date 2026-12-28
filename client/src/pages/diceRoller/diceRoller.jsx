import { useEffect, useState, useRef } from 'react';
import FixedHeader from '../../components/headerComponents/fixedHeader';
import PageHeading from '../../components/headerComponents/pageHeading';
import Roll from '../../components/roll';
import {RollData} from '../../js/rollDice';
import AutoSaveStatus from '../../components/autoSaveStatus';
import auth from '../../utils/auth';
import apiRequest from '../../utils/apiRequest';
import useAutoSave from '../../utils/useAutoSave';

function sendRolls(changes){
    return apiRequest('PUT', '/api/rolls', changes);
}

export default function DiceRoller() {
    let [rolls, setRolls] = useState([]);

    // Checked once, so that the save status is still there to say when the login has expired
    let [loggedIn] = useState(() => auth.loggedIn());
    let [loadError, setLoadError] = useState("");
    const autoSave = useAutoSave(sendRolls);

    // Only once the saved rolls are on the page, because saving replaces all of them
    let canSave = useRef(false);
    let rollsHolder = useRef(null);
    let addedRoll = useRef(false);

    // A new roll goes to the end of the list, which can be off the screen
    useEffect(() => {
        if(!addedRoll.current) return;
        addedRoll.current = false;
        rollsHolder.current.lastElementChild.scrollIntoView({block: "nearest"});
    }, [rolls])

    useEffect(() => {
        async function getData(){
            const {data, error} = await apiRequest('GET', '/api/rolls');
            if(error){
                setLoadError(error);
                return;
            }
            setRolls(data.map((roll, index) => ({...roll, index})));
            canSave.current = true;
        }

        if(loggedIn){
            getData();
        }
    }, [])

    // Every change to the list goes through here, so that all of them are saved
    function changeRolls(newRolls){
        setRolls(newRolls);
        if(canSave.current) autoSave.save({rolls: newRolls});
    }

    function clearAll(){
        if(confirm("Are you sure you want to remove all of your rolls?")) changeRolls([]);
    }

    function createRollFromButton(){
        let newRoll = new RollData()
        newRoll.name = "New Roll";
        newRoll.index = rolls.length;
        addedRoll.current = true;
        changeRolls([...rolls, newRoll]);
    }

    const updateMethods = {
        updateRoll(roll){
            const updatedRolls = rolls.map((r) => {
                if(r.index == roll.index){
                    r = roll;
                    return r;
                }
                else{
                    return r;
                }
            });
            changeRolls(updatedRolls);
        },
        updateName(index, name){
            const updatedRolls = rolls.map((r) => {
                if(r.index == index){
                    r.name = name;
                    return r;
                }
                else{
                    return r;
                }
            });
           changeRolls(updatedRolls);
        },
        removeRoll(index){
            const updatedRolls = rolls.filter((roll) => {
                return roll.index !== index;
            })
            for(let i = 0; i < updatedRolls.length; i++){
                updatedRolls[i].index = i;
            }
            changeRolls(updatedRolls);
        }
    }

    return (
        <main id="roller-page">
            <FixedHeader/>
            <PageHeading title="Dice Roller"/>

            <div className="page-actions">
                <button id="new-roll" className="btn btn-main" onClick={createRollFromButton}>+ New Roll</button>
                {rolls.length > 0 ? <button id="clear-all" className="btn btn-page" onClick={clearAll}>Clear All</button> : null}
                {loggedIn ? <AutoSaveStatus autoSave={autoSave} problem={loadError && `Your saved rolls didn't load, so changes aren't being saved. ${loadError}`}/> : null}
            </div>

            <section id="rolls-holder" ref={rollsHolder}>
                {rolls.map((roller, index) => <Roll roll={roller} update={updateMethods} key={index}/>)}
            </section>
        </main>
    );
}
