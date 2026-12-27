import DieInput from "../../components/dieInput";

export default function CustomModsBox({spellData, setSpellData, startingDice}){
    function updateCustomMods(dieType, value){
        let temp = {...spellData};
        temp.customMods[dieType] = value;
        setSpellData(temp);
    }

    function clearCustomMods(){
        let temp = {...spellData};
        temp.customMods = {...startingDice};
        setSpellData(temp);
    }

    return (
        <div id="custom-modifiers">
            <h3 className="step-subheading">Custom Modifiers</h3>
            <div className="input-box">
                <div className="input-column">
                    <DieInput label="Proficiency" picture="ProficiencyBlank" value={spellData.customMods.proficiency} onChange={value => updateCustomMods("proficiency", value)}/>
                    <DieInput label="Ability" picture="AbilityBlank" value={spellData.customMods.ability} onChange={value => updateCustomMods("ability", value)}/>
                    <DieInput label="Boost" picture="BoostBlank" value={spellData.customMods.boost} onChange={value => updateCustomMods("boost", value)}/>
                    <DieInput label="Upgrade Ability" value={spellData.customMods.upgradeAbility} onChange={value => updateCustomMods("upgradeAbility", value)}/>
                </div>
                <div className="input-column">
                    <DieInput label="Challenge" picture="ChallengeBlank" value={spellData.customMods.challenge} onChange={value => updateCustomMods("challenge", value)}/>
                    <DieInput label="Difficulty" picture="DifficultyBlank" value={spellData.customMods.difficulty} onChange={value => updateCustomMods("difficulty", value)}/>
                    <DieInput label="Penalty" picture="PenaltyBlank" value={spellData.customMods.penalty} onChange={value => updateCustomMods("penalty", value)}/>
                    <DieInput label="Upgrade Difficulty" value={spellData.customMods.upgradeDifficulty} onChange={value => updateCustomMods("upgradeDifficulty", value)}/>
                </div>
                <div className="input-column plain">
                    <DieInput label="Automatic Successes" min={null} value={spellData.customMods.autoSuccess} onChange={value => updateCustomMods("autoSuccess", value)}/>
                    <DieInput label="Automatic Advantage" min={null} value={spellData.customMods.autoAdvantage} onChange={value => updateCustomMods("autoAdvantage", value)}/>
                    <button onClick={clearCustomMods} id="clear-custom" className="btn btn-quiet">Clear Custom Modifiers</button>
                </div>
            </div>
        </div>
    )
}
