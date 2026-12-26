import './spellBuilder.css';
import FixedHeader from "../../components/headerComponents/fixedHeader";
import PageHeading from "../../components/headerComponents/pageHeading";
import {useState, useEffect} from 'react';
import {RollData, ResultData, rollDice} from '../../js/rollDice';
import RangeSelector from './rangeSelector';
import TargetTypeBox from './targetTypeBox';
import SpellEffectList from './spellEffectList';
import ScholarlySpellCard from '../../components/scholarlySpellCard';
import CustomModsBox from './customModsBox';
import {assembleDicePool, Ranges, TargetTypes} from './buildSpell';
import RollerResult from '../../components/rollerResult';
import RollResults from '../../components/rollResults';
import SpellStep from './spellStep';
import getUrl from '../../utils/getUrl';
import {spellEffects} from '../../data/scholarlySpellEffects';


function SpellData(){
    this.range = Ranges.ENGAGED;
    this.targetType = TargetTypes.SINGLE;
    this.targetNum = 2;
    this.currentEffects = [];
    this.customMods = new RollData();
}

export {SpellData}

export default function SpellBuilder(){
    let [spellData, setSpellData] = useState(new SpellData);
    let [spellList, setSpellList] = useState(spellEffects);
    let [choosingSpell, setChoosingSpell] = useState(false);
    let [finalDicePool, setFinalDicePool] = useState(new RollData);
    let [results, setResults] = useState(new ResultData);

    // useEffect(() => {
    //     async function getData(){
    //         try{
    //             const response = await fetch(getUrl() + '/api/data/spelleffects', {
    //                 method: 'GET',
    //                 headers: { 'Content-Type': 'application/json' }
    //             })
    
    //             const data = await response.json();
    //             setSpellList(data);
    //         }
    //         catch(err){
    //             console.log(err);
    //         }
    //     }
    //     getData();
    // }, [])

    function updateSpellData(property, value){
        // one click on the target count changes the count and the targeting type, so build on the newest data
        setSpellData(data => ({...data, [property]: value}));
    }
    
    function addSpellEffect(effect){
        let temp = {...spellData};
        // a copy, so that the same effect added twice keeps separate node counts
        temp.currentEffects.push({...effect, nodes: 1, special: 0});
        setSpellData(temp);
        setChoosingSpell(false);
    }

    const updateEffectMethods={
        updateEffect(index, property, value){
            let temp = {...spellData};
            temp.currentEffects[index][property] = value;
            setSpellData(temp);
        },
        removeEffect(index){
            let temp = {...spellData};
            temp.currentEffects.splice(index, 1);
            setSpellData(temp);
        }
    }

    function performRoll(){
        let dicePool = assembleDicePool(spellData);
        setResults(rollDice(dicePool));
    }

    return (
        <main id="spell-builder" className="restyled">
            <FixedHeader/>
            <PageHeading title="Spell Builder"/>
            <p className="spell-intro">Each time you cast a scholarly spell, you must make a Scholarly Magic skill check. The Difficulty of this skill check will depend on various factors. When you cast a scholarly spell, follow the steps listed below to determine the Difficulty of the Scholarly Magic skill check.</p>

            <SpellStep title="Step 1. Choose the Maximum Range Band">
                <RangeSelector spellData={spellData} Ranges={Ranges} updateSpellData={updateSpellData}/>
            </SpellStep>

            <SpellStep title="Step 2. Choose a Targeting Type">
                <div id="targeting-box">
                    <TargetTypeBox spellData={spellData} updateSpellData={updateSpellData} myType={TargetTypes.SINGLE}/>
                    <TargetTypeBox spellData={spellData} updateSpellData={updateSpellData} myType={TargetTypes.MULTI}/>
                    <TargetTypeBox spellData={spellData} updateSpellData={updateSpellData} myType={TargetTypes.AREA}/>
                </div>
            </SpellStep>

            <SpellStep title="Step 3. Choose Spell Effects">
                <p>Choose which Spell Effects to include in the spell. You may add the same Spell Effect multiple times. Each instance of a Spell Effect is referred to as a node. The total number of nodes included in a spell must be equal to or less than your Intellect.  For each node added to the spell, modify the skill check roll by the Casting Modifier</p>
                {spellData.currentEffects.length > 0 ? (
                    <div id="chosen-effects">
                        {spellData.currentEffects.map((effect, index) => {
                            return <ScholarlySpellCard key={index} spell={effect} updateMethods={updateEffectMethods} index={index}/>
                        })}
                    </div>
                ):null}
                {choosingSpell ? <SpellEffectList spellList={spellList} addSpellEffect={addSpellEffect}/> : null}
                <div className="step-actions">
                    {!choosingSpell ? <button id="add-effect" className="btn" onClick={() => setChoosingSpell(true)}>+ Add Spell Effect</button> : null}
                    {spellData.currentEffects.length > 0 ? (
                        <button id="clear-effects" className="btn btn-quiet" onClick={() => updateSpellData("currentEffects", [])}>Clear All Effects</button>
                    ):null}
                </div>
            </SpellStep>

            <SpellStep title="Step 4. Assemble the Dice Pool">
                <p>Assemble all the dice for your Scholarly Magic skill check, including your Intellect and Magic Scholarly skill ranks, dice from Steps 1-3, and from other factors (environment, gear, talents, etc.).</p>
                <CustomModsBox spellData={spellData} setSpellData={setSpellData}/>
                <div className="step-actions">
                    <button id="assemble-pool" className="btn" onClick={() => setFinalDicePool(assembleDicePool(spellData))}>Assemble Dice Pool</button>
                </div>
                <h3 className="step-subheading">Final Dice Pool</h3>
                <div className="output-box" id="final-pool">
                    <RollerResult result={finalDicePool.proficiency} label="Proficiency" picture="ProficiencyBlank"/>
                    <RollerResult result={finalDicePool.ability} label="Ability" picture="AbilityBlank"/>
                    <RollerResult result={finalDicePool.boost} label="Boost" picture="BoostBlank"/>
                    <RollerResult result={finalDicePool.challenge} label="Challenge" picture="ChallengeBlank"/>
                    <RollerResult result={finalDicePool.difficulty} label="Difficulty" picture="DifficultyBlank"/>
                    <RollerResult result={finalDicePool.penalty} label="Penalty" picture="PenaltyBlank"/>
                    <RollerResult result={finalDicePool.autoSuccess} label="Automatic Successes"/>
                </div>
            </SpellStep>

            <SpellStep title="Step 5. Spend Stamina">
                <p>Casting a scholarly spell costs 1 Stamina.</p>
            </SpellStep>

            <SpellStep title="Step 6. Make Scholarly Magic Skill Check">
                <p>Make the skill check. If you fail the check you still lose the Stamina and your Action, but the effects of the spell do not occur. If you succeed, proceed to Step 7.</p>
                <div className="step-actions">
                    <button className="btn btn-main roll-dice" onClick={performRoll}>Roll Dice</button>
                </div>
                <RollResults results={results}/>
            </SpellStep>

            <SpellStep title="Step 7. Resolve Spell Roll and Effects of Spell">
                <p>Each spell effect will affect each valid target in the area of the spell. The caster decides the order that the spell effects resolve when interacting with targets, but the effect order must be the same for all targets affected.</p>
            </SpellStep>
        </main>
    )
}
