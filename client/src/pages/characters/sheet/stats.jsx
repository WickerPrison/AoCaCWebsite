import NumberInput from './numberInput';
import {RollData} from '../../../js/rollDice';

const attributes = ["Agility", "Brawn", "Cunning", "Intellect", "Presence", "Willpower"];

// The numbers looked up most in play: attributes and defenses on top, then Hit Points, Stamina and the rest
export default function Stats({character, changeCharacter, openRoll}){
    // What every number box needs
    const sheet = {values: character, changeValues: changeCharacter};

    // One Ability die for each point, without any skill
    function rollAttribute(attribute){
        const roll = new RollData();
        roll.name = attribute;
        roll.ability = character[attribute.toLowerCase()];
        openRoll(roll);
    }

    return (
        <section className="sheet stats" aria-label="Attributes and health">
            <div className="stats-top">
                <div className="sheet-attributes">
                    {attributes.map(attribute => (
                        <div key={attribute} className="sheet-attribute">
                            <label className="attribute-die">
                                <img src="/SVG/d8.svg" alt=""/>
                                <NumberInput name={attribute.toLowerCase()} aria-label={attribute} {...sheet}/>
                            </label>
                            <button type="button" className="attribute-roll" title={`Roll ${attribute}`} onClick={() => rollAttribute(attribute)}>{attribute}</button>
                        </div>
                    ))}
                </div>
                <div className="sheet-defenses">
                    <Stat label="Melee Defense" name="meleeDefense" {...sheet}/>
                    <Stat label="Ranged Defense" name="rangedDefense" {...sheet}/>
                </div>
            </div>
            <div className="stats-bottom">
                <Stat label="Hit Points" name="hp" maxName="maxHp" {...sheet}/>
                <Stat label="Temporary HP" name="temporaryHp" optional {...sheet}/>
                <Stat label="Stamina" name="stamina" maxName="maxStamina" {...sheet}/>
                <Stat label="Movement Points" name="movementPoints" {...sheet}/>
                <Stat label="Healing Resistance" name="healingResistance" {...sheet}/>
                <Stat label="Damage Reduction" name="damageReduction" {...sheet}/>
                <CustomStat {...sheet}/>
            </div>
        </section>
    );
}

// One number with its name. Hit Points and Stamina also have a maximum.
function Stat({label, name, maxName, ...rest}){
    return (
        <div className="stat">
            <span className="sheet-label">{label}</span>
            <span className="stat-numbers">
                <NumberInput name={name} aria-label={label} {...rest}/>
                {maxName ? <><span aria-hidden="true">/</span><NumberInput name={maxName} aria-label={`Maximum ${label}`} {...rest}/></> : null}
            </span>
        </div>
    );
}

// A resource that only some characters have, such as Devotion. The player names it.
function CustomStat(sheet){
    return (
        <div className="stat custom-stat">
            <input
                type="text"
                className="custom-name"
                aria-label="Name of a custom value"
                placeholder="Custom"
                value={sheet.values.customName}
                onChange={evt => sheet.changeValues({customName: evt.target.value})}
            />
            <span className="stat-numbers">
                <NumberInput name="customValue" optional aria-label="Custom value" {...sheet}/>
                <span aria-hidden="true">/</span>
                <NumberInput name="customMax" optional aria-label="Maximum custom value" {...sheet}/>
            </span>
        </div>
    );
}
