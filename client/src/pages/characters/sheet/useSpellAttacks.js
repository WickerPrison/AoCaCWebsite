import {useEffect, useState} from 'react';
import auth from '../../../utils/auth';
import getUrl from '../../../utils/getUrl';

// Gets the official attacks that aren't weapons, which is where the spell attacks are.
// spellAttacks is null until they arrive. If they can't be loaded it's empty, and hasFailed is true.
export default function useSpellAttacks(){
    const [spellAttacks, setSpellAttacks] = useState(null);
    const [hasFailed, setHasFailed] = useState(false);

    useEffect(() => {
        async function getSpellAttacks(){
            try{
                const response = await fetch(getUrl() + '/api/monsters/attacks', {
                    headers: {'Authorization': "token " + auth.getToken()}
                });
                const attacks = await response.json();
                setSpellAttacks(attacks.filter(attack => attack.official && !attack.isWeapon));
            }
            catch(err){
                console.log(err);
                setSpellAttacks([]);
                setHasFailed(true);
            }
        }
        getSpellAttacks();
    }, [])

    return {spellAttacks, hasFailed};
}
