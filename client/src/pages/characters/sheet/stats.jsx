const attributes = ["Agility", "Brawn", "Cunning", "Intellect", "Presence", "Willpower"];

// The numbers looked up most in play: attributes and defenses on top, then Hit Points, Stamina and the rest
export default function Stats(){
    return (
        <section className="sheet stats" aria-label="Attributes and health">
            <div className="stats-top">
                <div className="sheet-attributes">
                    {attributes.map(attribute => (
                        <label key={attribute} className="sheet-attribute">
                            <span className="attribute-die">
                                <img src="/SVG/d8.svg" alt=""/>
                                <input type="number" min="0"/>
                            </span>
                            {attribute}
                        </label>
                    ))}
                </div>
                <div className="sheet-defenses">
                    <Stat label="Melee Defense"/>
                    <Stat label="Ranged Defense"/>
                </div>
            </div>
            <div className="stats-bottom">
                <Stat label="Hit Points" hasMax/>
                <Stat label="Temporary HP"/>
                <Stat label="Stamina" hasMax/>
                <Stat label="Movement Points"/>
                <Stat label="Healing Resistance"/>
                <Stat label="Damage Reduction"/>
                <CustomStat/>
            </div>
        </section>
    );
}

// One number with its name. Hit Points and Stamina also have a maximum.
function Stat({label, hasMax}){
    return (
        <div className="stat">
            <span className="sheet-label">{label}</span>
            <span className="stat-numbers">
                <input type="number" min="0" aria-label={label}/>
                {hasMax ? <><span aria-hidden="true">/</span><input type="number" min="0" aria-label={`Maximum ${label}`}/></> : null}
            </span>
        </div>
    );
}

// A resource that only some characters have, such as Devotion. The player names it.
function CustomStat(){
    return (
        <div className="stat custom-stat">
            <input type="text" className="custom-name" aria-label="Name of a custom value" placeholder="Custom"/>
            <span className="stat-numbers">
                <input type="number" min="0" aria-label="Custom value"/>
                <span aria-hidden="true">/</span>
                <input type="number" min="0" aria-label="Maximum custom value"/>
            </span>
        </div>
    );
}
