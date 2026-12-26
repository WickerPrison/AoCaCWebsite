import {slots} from './locations';

// Where each slot goes around the picture. The line ends at a point on the body:
// y is how far down the picture that is, and reach is how far in from the picture's side.
const positions = {
    "Head": {side: "right", y: "7%", reach: .38},
    "Neck": {side: "left", y: "14%", reach: .42},
    "Torso": {side: "right", y: "30%", reach: .48},
    "Hand 1": {side: "left", y: "52%", reach: .07},
    "Hand 2": {side: "right", y: "52%", reach: .07},
    "Legs": {side: "left", y: "76%", reach: .36},
    "Feet": {side: "right", y: "97%", reach: .32}
};

// What the character wears or holds. It can't be changed here: it shows the items whose location is a slot.
export default function WornItems({items}){
    function getWorn(slot){
        const item = items.find(item => item.location === slot);
        return item ? item.name || "Unnamed item" : "–";
    }

    return (
        <section className="sheet worn-items">
            <h2 className="sheet-cap">Worn Items</h2>
            <dl className="worn-body">
                {slots.map(slot => {
                    const {side, y, reach} = positions[slot];
                    return (
                        <div key={slot} className={`worn-slot ${side}`} style={{"--y": y, "--reach": reach}}>
                            <dt className="sheet-label">{slot}</dt>
                            <dd title={getWorn(slot)}>{getWorn(slot)}</dd>
                        </div>
                    );
                })}
            </dl>
        </section>
    );
}
