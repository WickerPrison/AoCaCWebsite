import { useEffect, useState } from 'react';
import CreatureTypeSelector from './creatureTypeSelector';
import Stats from './stats';
import Skills from './skills';
import {talents as talentsList} from '../../data/talents';
import {abilities as abilitiesList} from '../../data/abilities';
import ResWeakImm from './resWeakImm';
import AttackList from './attackList';
import FormSection from './formSection';
import CheckField from '../../components/checkField';
import DieInput from '../../components/dieInput';
import SubmitMonster from './submitMonster';
import FlexibleTextarea from '../../components/flexibleTextarea';
import auth from '../../utils/auth';
import Checklist from '../../components/checklist/checklist';
import TalentsSelector from './talentsSelector';
import {getAbilityName, loadAbility} from '../../js/numberedAbilities';
import AddSpells from './addSpells';
import MultiPartSection, { loadPart } from './multiPartSection';

const Tiers={
    MINION: "Minion",
    RIVAL: "Rival",
    NEMESIS: "Nemesis",
    LEGENDARY: "Legendary",
    SWARM: "Swarm"
}

const defaultStats = {
    hp: 1,
    stamina: 1,
    dr: 0,
    meleeDef: 0,
    rangedDef: 0,
    movePts: 15,
    agility: 2, 
    brawn: 2,
    cunning: 2,
    intellect: 2,
    presence: 2,
    willpower: 2
}

export default function CreateMonster({editMonster, resetStateFunction = null}){
    const [name, setName] = useState("");
    const [tier, setTier] = useState(Tiers.MINION);
    const [sil, setSil] = useState(1);
    const [makePublic, setMakePublic] = useState(true);
    const [creatureTypes, setCreatureTypes] = useState(["Humanoid"]);
    const [stats, setStats] = useState(defaultStats);
    const [showTalentList, setShowTalentList] = useState(false);
    const [talents, setTalents] = useState([]);
    const [showAbilitiesList, setShowAbilitiesList] = useState(false);
    const [abilities, setAbilities] = useState([]);
    const [specialFeatures, setSpecialFeatures] = useState("");
    const [skills, setSkills] = useState([]);
    const [conditionImmunities, setConditionImmunities] = useState([]);
    const [damageImmunities, setDamageImmunities] = useState([]);
    const [customImmunities, setCustomImmunities] = useState("");
    const [weakResist, setWeakResist] = useState([]);
    const [attacks, setAttacks] = useState([]);
    const [official, setOfficial] = useState(false);
    const [hasSpells, setHasSpells] = useState(false);
    const [spells, setSpells] = useState([]);
    const [multiPart, setMultiPart] = useState(false);
    const [parts, setParts] = useState([]);
    
    function getStates(){
        const data = {
            name, 
            tier, 
            sil, 
            makePublic, 
            creatureTypes, 
            stats, 
            talents, 
            abilities, 
            specialFeatures, 
            skills, 
            conditionImmunities, 
            damageImmunities, 
            customImmunities, 
            weakResist, 
            attacks, 
            spells: hasSpells ? spells : [], 
            parts: multiPart ? parts : [], 
            official
        }
        return data;
    }

    function resetStates(){
        setName("");
        setTier(Tiers.MINION);
        setSil(1);
        setMakePublic(true);
        setCreatureTypes(["Humanoid"]);
        setStats(defaultStats);
        setTalents([]);
        setAbilities([]);
        setSpecialFeatures("");
        setSkills([]);
        setConditionImmunities([]);
        setDamageImmunities([]);
        setCustomImmunities("");
        setWeakResist([]);
        setAttacks([]);
        setHasSpells(false);
        setSpells([]);
        setMultiPart(false);
        setParts([]);
        setOfficial(false);
        window.scrollTo({top: 0, behavior: "smooth"});
        if(resetStateFunction) resetStateFunction();
    }

    useEffect(() => {
        if(editMonster){
            setName(editMonster.name);
            setTier(editMonster.tier);
            setSil(editMonster.sil);
            setMakePublic(editMonster.public);
            setCreatureTypes(editMonster.creatureTypes);
            setStats({
                hp: editMonster.hp,
                stamina: editMonster.stamina,
                dr: editMonster.damageReduction,
                meleeDef: editMonster.meleeDefense,
                rangedDef: editMonster.rangedDefense,
                movePts: editMonster.speed,
                agility: editMonster.agility,
                brawn: editMonster.brawn,
                cunning: editMonster.cunning,
                intellect: editMonster.intellect,
                presence: editMonster.presence,
                willpower: editMonster.willpower
            });
            let talents = [];
            for(let i = 0; i < editMonster.talents.length; i++){
                let talent  = structuredClone(talentsList.find(talent => talent.Name == editMonster.talents[i].Name));
                talent.ranks = editMonster.talents[i].ranks;
                talents.push(talent);
            }
            setTalents(talents);
            setAbilities(editMonster.abilities.map(loadAbility));
            setSpecialFeatures(editMonster.specialFeatures);
            setSkills(editMonster.skills);
            setConditionImmunities(editMonster.conditionImmunities);
            setDamageImmunities(editMonster.damageImmunities);
            if(editMonster.customImmunities){
                setCustomImmunities(editMonster.customImmunities);
            }
            setWeakResist(editMonster.resistWeakArray);
            setAttacks(editMonster.attacks);
            setHasSpells(editMonster.spells.length > 0);
            setSpells(editMonster.spells);
            setMultiPart(editMonster.parts.length > 0);
            setParts(editMonster.parts.map(loadPart));
            setOfficial(editMonster.official);
        }
    },[])

    function togglePublic(){
        if(official){
            setMakePublic(true);
            return;
        }
        setMakePublic(!makePublic);
    }

    function toggleOfficial(){
        setOfficial(!official);
        if(!official){
            setMakePublic(true); 
        }
    }

    const setTalentsAbilitiesString = () => {
        let output = "";
        const combined = talents.concat(abilities);
        switch(combined.length){
            case 0:
                break;
            case 1:
                output += setTalentAbilityText(combined, 0);
                break;
            case 2: 
                output += setTalentAbilityText(combined, 0) + ", " + setTalentAbilityText(combined, 1);
                break;
            default:
                for(let i = 0; i < combined.length - 1; i++){
                    output += setTalentAbilityText(combined, i) + ", ";
                }
                output += setTalentAbilityText(combined, combined.length - 1);
                break;
        }
        return output;
    }

    const setTalentAbilityText = (combined, index) => {
        if(combined[index].ranks > 1){
            return combined[index].Name + ` (${combined[index].ranks} ranks)`;
        } 
        else return getAbilityName(combined[index]);
    }

    return (
        <form id="create-monster" onSubmit={e => e.preventDefault()}>
            <FormSection title="Basic Info">
                <div className="basic-info">
                    <label className="field">Name
                        <input type="text" value={name} onChange={e => setName(e.target.value)}/>
                    </label>
                    <label className="field">Tier
                        <select value={tier} onChange={e => setTier(e.target.value)}>
                            {Object.values(Tiers).map(option => <option key={option} value={option}>{option}</option>)}
                        </select>
                    </label>
                    <DieInput label="Silhouette" value={sil} onChange={setSil}/>
                </div>
                <CreatureTypeSelector creatureTypes={creatureTypes} setCreatureTypes={setCreatureTypes}/>
            </FormSection>

            <FormSection title="Stats and Features">
                <Stats stats={stats} setStats={setStats}/>
                <label className="field">Special Features
                    <FlexibleTextarea input={specialFeatures} setOutput={setSpecialFeatures}/>
                </label>
                <div className="chip-field">
                    <span className="field-label">Talents / Abilities</span>
                    {talents.length + abilities.length > 0 ? <p className="chosen-talents">{setTalentsAbilitiesString()}</p> : null}
                    <div className="form-actions">
                        <button type="button" className="btn" onClick={() => setShowTalentList(true)}>+ Add Talents</button>
                        <button type="button" className="btn" onClick={() => setShowAbilitiesList(true)}>+ Add Abilities</button>
                    </div>
                </div>
                <TalentsSelector options={talentsList} currentOptions={talents} setOptions={setTalents} showMenu={showTalentList} setShowMenu={setShowTalentList}/>
                <Checklist options={abilitiesList} currentOptions={abilities} setOptions={setAbilities} showMenu={showAbilitiesList} setShowMenu={setShowAbilitiesList} title="Abilities"/>
            </FormSection>

            <FormSection title="Skill Ranks">
                <Skills skills={skills} setSkills={setSkills} tier={tier} hp={stats.hp}/>
            </FormSection>

            <FormSection title="Resistances, Weaknesses, and Immunities">
                <ResWeakImm conditionImmunities={conditionImmunities} setConditionImmunities={setConditionImmunities} damageImmunities={damageImmunities} setDamageImmunities={setDamageImmunities} customImmunities={customImmunities} setCustomImmunities={setCustomImmunities} weakResist={weakResist} setWeakResist={setWeakResist}/>
            </FormSection>

            <FormSection title="Attacks">
                <AttackList attacks={attacks} setAttacks={setAttacks}/>
            </FormSection>

            <FormSection title="Scholarly Magic">
                <AddSpells hasSpells={hasSpells} setHasSpells={setHasSpells} spells={spells} setSpells={setSpells}/>
            </FormSection>

            <FormSection title="Multi Part">
                <MultiPartSection multiPart={multiPart} setMultiPart={setMultiPart} parts={parts} setParts={setParts}/>
            </FormSection>

            <FormSection title="Finalize">
                <div className="check-fields">
                    <CheckField label="Make Public" checked={makePublic} onChange={togglePublic}/>
                    {auth.getProfile().data.isAdmin ? <CheckField label="Make Official" checked={official} onChange={toggleOfficial}/> : null}
                </div>
                <div className="form-actions">
                    <button type="button" className="btn btn-main" onClick={evt => SubmitMonster(evt, getStates(), resetStates, editMonster ? editMonster._id : null)}>Submit</button>
                </div>
            </FormSection>
        </form>
    )
}
