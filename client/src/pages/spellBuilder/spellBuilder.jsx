import FixedHeader from "../../components/headerComponents/fixedHeader";
import PageHeading from "../../components/headerComponents/pageHeading";
import SpellSteps from './spellSteps';
import {spellEffects} from '../../data/scholarlySpellEffects';

export default function SpellBuilder(){
    return (
        <main>
            <FixedHeader/>
            <PageHeading title="Spell Builder"/>
            <SpellSteps spellList={spellEffects}/>
        </main>
    )
}
