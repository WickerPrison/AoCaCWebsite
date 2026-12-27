import {useState} from 'react';
import getAttackDamage from '../js/attackDamage';

// The damage of an attack. A click switches between the total, such as 3, and how it adds up, such as 1 + Brawn.
export default function DamageToggle({attack, attacker}){
    const [showParts, setShowParts] = useState(false);
    const {total, parts} = getAttackDamage(attack, attacker);

    return (
        <button type="button" className="toggle-text" title="Show how the damage adds up" onClick={() => setShowParts(!showParts)}>
            {showParts ? parts : total}
        </button>
    );
}
