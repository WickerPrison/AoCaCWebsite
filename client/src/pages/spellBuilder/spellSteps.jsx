import './spellBuilder.css';
import {useEffect, useState} from 'react';
import {RollData, ResultData, rollDice, getAutoLabels} from '../../js/rollDice';
import RangeSelector from './rangeSelector';
import TargetTypeBox from './targetTypeBox';
import SpellEffectList from './spellEffectList';
import ScholarlySpellCard from '../../components/scholarlySpellCard';
import CustomModsBox from './customModsBox';
import {SpellData, getStaminaCost, assembleDicePool, Ranges, TargetTypes} from './buildSpell';
import RollerResult from '../../components/rollerResult';
import RollResults from '../../components/rollResults';
import SpellStep from './spellStep';
import CheckField from '../../components/checkField';

// All the steps of casting a scholarly spell, for the Spell Builder page and the character sheet.
// spellList has the effects to choose from, grouped by tier like spellEffects in scholarlySpellEffects.js.
// startingDice has the dice that Custom Modifiers starts with, such as those of a character's skill.
// stamina is what the character has left, and setStamina changes it. The Spell Builder page has no character, so it passes neither.
export default function SpellSteps({spellList, startingDice = new RollData(), stamina, setStamina}){
    // a copy, because changing a modifier changes this object
    let [spellData, setSpellData] = useState(() => new SpellData({...startingDice}));
    let [choosingSpell, setChoosingSpell] = useState(false);
    let [results, setResults] = useState(new ResultData);
    let [spendsStamina, setSpendsStamina] = useState(true);

    // Worked out again whenever something about the spell changes
    const finalDicePool = assembleDicePool(spellData);
    const autoLabels = getAutoLabels(finalDicePool);
    const staminaCost = getStaminaCost(spellData);

    // On the character sheet, the player can change the character while a spell is being built.
    // New dice for the skill replace the old ones, and the other modifiers stay.
    const {proficiency, ability} = startingDice;
    useEffect(() => {
        setSpellData(data => ({...data, customMods: {...data.customMods, proficiency, ability}}));
    }, [proficiency, ability]);

    // Effects that the character no longer knows leave the spell
    const effectNames = Object.values(spellList).flat().map(effect => effect.Name);
    useEffect(() => {
        setSpellData(data => ({...data, currentEffects: data.currentEffects.filter(effect => effectNames.includes(effect.Name))}));
    }, [effectNames.join()]);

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
        setResults(rollDice(finalDicePool));
        if(setStamina && spendsStamina) setStamina(Math.max(0, stamina - staminaCost));
    }

    return (
        <div id="spell-builder">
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
                <CustomModsBox spellData={spellData} setSpellData={setSpellData} startingDice={startingDice}/>
                <h3 className="step-subheading">Final Dice Pool</h3>
                <div className="output-box" id="final-pool">
                    <RollerResult result={finalDicePool.proficiency} label="Proficiency" picture="ProficiencyBlank"/>
                    <RollerResult result={finalDicePool.ability} label="Ability" picture="AbilityBlank"/>
                    <RollerResult result={finalDicePool.boost} label="Boost" picture="BoostBlank"/>
                    <RollerResult result={finalDicePool.challenge} label="Challenge" picture="ChallengeBlank"/>
                    <RollerResult result={finalDicePool.difficulty} label="Difficulty" picture="DifficultyBlank"/>
                    <RollerResult result={finalDicePool.penalty} label="Penalty" picture="PenaltyBlank"/>
                    <RollerResult result={Math.abs(finalDicePool.autoSuccess)} label={autoLabels.success}/>
                    <RollerResult result={Math.abs(finalDicePool.autoAdvantage)} label={autoLabels.advantage}/>
                </div>
            </SpellStep>

            <SpellStep title="Step 5. Spend Stamina">
                <p>Casting a scholarly spell costs 1 Stamina.</p>
                {setStamina ? (
                    <div className="step-actions">
                        <CheckField label={`Spend ${staminaCost} Stamina when I roll (${stamina} left)`} checked={spendsStamina} onChange={() => setSpendsStamina(!spendsStamina)}/>
                    </div>
                ):null}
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
        </div>
    )
}
