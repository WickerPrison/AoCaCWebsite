import {useEffect, useState} from 'react';
import {useParams} from 'react-router-dom';
import SiteHeader from '../../components/headerComponents/siteHeader';
import PageHeading from '../../components/headerComponents/pageHeading';
import characterRequest from './characterRequest';
import useAutoSave, {SaveStatus} from './useAutoSave';
import StatsTab from './sheet/statsTab';
import InventoryTab from './sheet/inventoryTab';
import TalentTreesTab from './sheet/talentTreesTab';
import InnateTab from './sheet/innateTab';
import ScholarlyTab from './sheet/scholarlyTab';
import SpellBuilderTab from './sheet/spellBuilderTab';
import cleanResistances from './sheet/cleanResistances';
import {isBlankItem} from './sheet/blankItem';
import {getSavedEntries} from '../../js/attackEntries';
import {talentTrees} from '../../data/talentTrees';
import './characterSheet.css';

const tabOptions = {
    STATS: "STATS",
    INVENTORY: "INVENTORY",
    TALENT_TREES: "TALENT_TREES",
    INNATE: "INNATE",
    SCHOLARLY: "SCHOLARLY",
    SPELL_BUILDER: "SPELL_BUILDER"
};

// A tab with a function at the end only shows when that function returns true for the character
const tabs = [
    [tabOptions.STATS, "Stats"],
    [tabOptions.INVENTORY, "Inventory"],
    [tabOptions.TALENT_TREES, "Talent Trees"],
    [tabOptions.INNATE, "Innate", character => hasClassFrom(character, "Innate Magic")],
    [tabOptions.SCHOLARLY, "Scholarly", character => hasClassFrom(character, "Scholarly Magic")],
    [tabOptions.SPELL_BUILDER, "Spell Builder", knowsSpellEffects]
];

function knowsSpellEffects(character){
    return character.knownSpellEffects.length > 0;
}

// Checks every class, because character.field only follows the first one
function hasClassFrom(character, field){
    return talentTrees.some(tree => tree.Field === field && character.classes.includes(tree.Name));
}

export default function CharacterSheet(){
    const {id} = useParams();
    const [character, setCharacter] = useState(null);
    const [loadError, setLoadError] = useState("");
    const [tab, setTab] = useState(tabOptions.STATS);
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
        if(toSave.attacks) toSave.attacks = getSavedEntries(toSave.attacks);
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
                        {tabs.filter(([, , isShown]) => !isShown || isShown(character)).map(([option, label]) => (
                            <button key={option} type="button" className={`btn btn-page ${tab === option ? "selected" : ""}`} aria-pressed={tab === option} onClick={() => setTab(option)}>{label}</button>
                        ))}
                    </div>
                    {tab === tabOptions.STATS ? <StatsTab character={character} changeField={changeField} changeCharacter={changeCharacter}/> : null}
                    {tab === tabOptions.INVENTORY ? <InventoryTab character={character} changeField={changeField} changeCharacter={changeCharacter}/> : null}
                    {tab === tabOptions.TALENT_TREES ? <TalentTreesTab character={character} changeCharacter={changeCharacter}/> : null}
                    {tab === tabOptions.INNATE ? <InnateTab character={character} changeCharacter={changeCharacter}/> : null}
                    {tab === tabOptions.SCHOLARLY ? <ScholarlyTab character={character} changeCharacter={changeCharacter}/> : null}
                    {/* Hidden instead of removed on the other tabs, so that the spell is still there when the player comes back */}
                    {knowsSpellEffects(character) ? (
                        <div hidden={tab !== tabOptions.SPELL_BUILDER}>
                            <SpellBuilderTab character={character} changeCharacter={changeCharacter}/>
                        </div>
                    ) : null}
                    <div className={`save-status ${problem ? "save-problem" : ""}`}>
                        <p role="status">{problem || progress}</p>
                        {status === SaveStatus.FAILED ? <button type="button" className="btn btn-quiet" onClick={saveNow}>Try Again</button> : null}
                    </div>
                </>
            ) : <p role="status">{loadError}</p>}
        </main>
    );
}
