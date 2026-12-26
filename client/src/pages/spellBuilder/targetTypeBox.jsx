import DieInput from "../../components/dieInput";

const title={
    "SINGLE": "Single Target",
    "MULTI": "Multi-Target",
    "AREA": "Area Target"
}

const text={
    "SINGLE": "Choose a single target. Does not affect the Difficulty of the spell check.",
    "MULTI": "Choose 2 or more targets within your chosen range band. Increase the Difficulty of the spell check 1 time for each target chosen.",
    "AREA": "Choose a point within your chosen range band, all creatures within Engaged Range of this point are targeted by the spell. Upgrade the Difficulty of the spell check 3 times."
}

export default function TargetTypeBox({spellData, updateSpellData, myType}){
    const selected = spellData.targetType == myType;

    return(
        <div className={`target-type ${selected ? "selected" : ""}`} onClick={() => updateSpellData("targetType", myType)}>
            <button className="target-name" aria-pressed={selected}>{title[myType]}</button>
            <p>{text[myType]}</p>
            {myType == "MULTI" ? (
                <DieInput label="Number of Targets" min={2} value={spellData.targetNum} onChange={value => updateSpellData("targetNum", value)}/>
            ):null}
        </div>
    )
}
