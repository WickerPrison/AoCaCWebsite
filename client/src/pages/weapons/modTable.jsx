import { useEffect, useState } from "react"
import weaponPartNames from '../../js/weaponPartNames';

export default function ModTable({mods}){
    let [sortedMods, setSortedMods] = useState([]);
    
    useEffect(() => {
        let modsArray = [];
        for(let i = 0; i < weaponPartNames.length; i++){
            let partObject = {name: weaponPartNames[i], descriptions: []}
            for(let j = 0; j < mods.length; j++){
                if(mods[j].Parts.includes(weaponPartNames[i])){
                    partObject.descriptions.push(mods[j].Description);
                }
            }
            modsArray.push(partObject);
        }
        setSortedMods(modsArray);
    },[])
    
    return (
    <section id="modifications-table" className="sheet">
        <div className="sheet-cap"><h2>Weapon Modifications</h2></div>
        <p className="mod-explanation">Adding a weapon attachment to a weapon costs 30 gold. A weapon can have one attachment for each customization part. Modifications on this table can be added to weapons with the Fabrication skill.</p>
        {sortedMods.map((mod) => {
            return (
                <div key={mod.name} className="mod-part">
                    <div className="part-label">{mod.name}</div>
                    <div className="mod-descriptions">
                        {mod.descriptions.map((description, index) => {
                            return <div key={index} className="mod-desc">{description}</div>
                        })}
                    </div>
                </div>
            )
        })}

    </section>
    )
}