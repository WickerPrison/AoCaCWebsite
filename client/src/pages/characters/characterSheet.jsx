import {useEffect, useState} from 'react';
import {useParams} from 'react-router-dom';
import SiteHeader from '../../components/headerComponents/siteHeader';
import PageHeading from '../../components/headerComponents/pageHeading';
import characterRequest from './characterRequest';
import useAutoSave, {SaveStatus} from './useAutoSave';
import CharacterTab from './sheet/characterTab';
import EquipmentTab from './sheet/equipmentTab';
import TalentTreesTab from './sheet/talentTreesTab';
import cleanResistances from './sheet/cleanResistances';
import {isBlankItem} from './sheet/blankItem';
import './characterSheet.css';

const tabOptions = {
    CHARACTER: "CHARACTER",
    EQUIPMENT: "EQUIPMENT",
    TALENT_TREES: "TALENT_TREES"
};

const tabs = [
    [tabOptions.CHARACTER, "Character"],
    [tabOptions.EQUIPMENT, "Equipment"],
    [tabOptions.TALENT_TREES, "Talent Trees"]
];

export default function CharacterSheet(){
    const {id} = useParams();
    const [character, setCharacter] = useState(null);
    const [loadError, setLoadError] = useState("");
    const [tab, setTab] = useState(tabOptions.CHARACTER);
    const {save, saveNow, status, error} = useAutoSave(id);

    useEffect(() => {
        async function getCharacter(){
            const {data, error} = await characterRequest('GET', id);
            setCharacter(data);
            setLoadError(error);
        }
        getCharacter();
    }, [id])

    // changes holds only the fields that change, such as {race: "Human"}
    function changeCharacter(changes){
        setCharacter(current => ({...current, ...changes}));

        const toSave = {...changes};
        // Lines where no class was chosen stay on the page but aren't saved
        if(toSave.classes) toSave.classes = toSave.classes.filter(Boolean);
        // Blank injury, condition and item lines stay on the page in the same way
        if(toSave.criticalInjuries) toSave.criticalInjuries = toSave.criticalInjuries.filter(Boolean);
        if(toSave.conditions) toSave.conditions = toSave.conditions.filter(({duration, description}) => duration || description);
        if(toSave.items) toSave.items = toSave.items.filter(item => !isBlankItem(item));
        // A character always has a name, so a blank one isn't saved
        if(toSave.name?.trim() === "") toSave.name = undefined;
        if(toSave.resistWeakArray) toSave.resistWeakArray = cleanResistances(toSave.resistWeakArray);
        // The page has the full attacks, but the character only stores links to them
        if(toSave.attacks) toSave.attacks = toSave.attacks.map(attack => attack._id);
        save(toSave);
    }

    function changeField(evt){
        const {name, value} = evt.target;
        changeCharacter({[name]: value});
    }

    // Something the player has to act on, or blank
    function getProblem(){
        if(status === SaveStatus.FAILED) return `Not saved. ${error}`;
        if(!character.name.trim()) return "The character needs a name. The old one is kept until you type a new one.";
        return "";
    }

    const problem = character ? getProblem() : "";
    const progress = status === SaveStatus.WAITING ? "Saving…" : "All changes saved";

    return (
        <main id="character-sheet">
            <SiteHeader/>
            <PageHeading title="Character Sheet"/>
            {character ? (
                <>
                    <div className="page-tabs">
                        {tabs.map(([option, label]) => (
                            <button key={option} type="button" className={`btn btn-page ${tab === option ? "selected" : ""}`} aria-pressed={tab === option} onClick={() => setTab(option)}>{label}</button>
                        ))}
                    </div>
                    {tab === tabOptions.CHARACTER ? <CharacterTab character={character} changeField={changeField} changeCharacter={changeCharacter}/> : null}
                    {tab === tabOptions.EQUIPMENT ? <EquipmentTab character={character} changeField={changeField} changeCharacter={changeCharacter}/> : null}
                    {tab === tabOptions.TALENT_TREES ? <TalentTreesTab character={character} changeCharacter={changeCharacter}/> : null}
                    <div className={`save-status ${problem ? "save-problem" : ""}`}>
                        <p role="status">{problem || progress}</p>
                        {status === SaveStatus.FAILED ? <button type="button" className="btn btn-quiet" onClick={saveNow}>Try Again</button> : null}
                    </div>
                </>
            ) : <p role="status">{loadError}</p>}
        </main>
    );
}
