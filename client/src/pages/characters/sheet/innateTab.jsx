import InnateSpellCard from '../../talentTree/innateSpellCard';
import FundamentalistSpellCard from '../../talentTree/fundamentalistSpellCard';
import OneWithTheMagicks from './oneWithTheMagicks';
import useRollPopup from './useRollPopup';
import useSpellAttacks from './useSpellAttacks';
import addSpellAttacks from '../../../js/spellAttacks';
import {innateSpells} from '../../../data/innateSpells';
import {fundamentalistSpells} from '../../../data/fundamentalist';
import '../../talentTree/talentTree.css';
import './innateTab.css';

// A tier's name in the data, then its heading. The last three only have Fundamentalist spells.
const tiers = [
    ["Natural", "Natural Spells"],
    ["Developed", "Developed Spells"],
    ["Mastered", "Mastered Spells"],
    ["Law", "Laws"],
    ["Theories", "Theories"],
    ["Hypothesis", "Hypothesis"]
];

// Every spell that at least one of the classes can learn. A spell that two classes share is only listed once.
function getAvailableSpells(classes){
    const shared = innateSpells.filter(spell => spell.Classes.split(", ").some(name => classes.includes(name)));
    return classes.includes("Fundamentalist") ? [...shared, ...fundamentalistSpells] : shared;
}

// Shows when the character has a class from the Innate Magic field: the spells of those classes, with a box for the ones they know
export default function InnateTab({character, changeCharacter}){
    const spells = getAvailableSpells(character.classes);
    const known = character.knownInnateSpells;
    const {openRoll, rollPopup} = useRollPopup(spendStamina);
    const {spellAttacks, hasFailed} = useSpellAttacks();

    // Choosing a spell also gives the character its spell attack, if it has one
    function changeSpells(changes){
        changeCharacter(addSpellAttacks(changes, character, spellAttacks));
    }

    function toggleKnown(name){
        changeSpells({knownInnateSpells: known.includes(name) ? known.filter(other => other !== name) : [...known, name]});
    }

    function spendStamina(cost){
        changeCharacter({stamina: Math.max(0, character.stamina - cost)});
    }

    // What a card needs for its roll button. Only the spells that the character knows get it.
    const caster = {character, openRoll};

    const sections = tiers.map(([tier, heading]) => {
        const tierSpells = spells.filter(spell => spell.Tier === tier);
        if(tierSpells.length === 0) return null;

        return (
            <section key={tier} className="tab-section">
                <h2>{heading}</h2>
                <div className="innate-spells">
                    {tierSpells.map(spell => {
                        // Fundamentalist spells have a positive and a negative version, so they have their own card
                        const Card = spell.Positive ? FundamentalistSpellCard : InnateSpellCard;
                        const isKnown = known.includes(spell.Name);
                        return (
                            <Card
                                key={spell.Name}
                                spell={spell}
                                isKnown={isKnown}
                                toggleKnown={() => toggleKnown(spell.Name)}
                                caster={isKnown ? caster : undefined}
                            />
                        );
                    })}
                </div>
            </section>
        );
    });

    return (
        <>
            {hasFailed ? <p role="status">The spell attacks could not be loaded. You can still add them on the Stats tab.</p> : null}
            {/* Spells can't be chosen until the spell attacks are here, or theirs would be missed */}
            <fieldset className="spell-choices" disabled={!spellAttacks}>
                {sections}
                <OneWithTheMagicks character={character} changeField={evt => changeSpells({[evt.target.name]: evt.target.value})} classSpells={spells} caster={caster}/>
            </fieldset>
            {rollPopup}
        </>
    );
}
