import './talentTree.css';
import {Fragment, useEffect, useRef, useState} from 'react';
import Talent from './talent';
import CopyButton from '../../components/copyButton';
import TalentCheckbox from './talentCheckbox';
import getTalentDescription from './getTalentDescription';

const rowCosts = [5, 10, 15, 20, 25];
const rowLength = 4;

// selected and toggleSelected are only for the character sheet. selected holds the places of the selected talents, from 0 to 19.
export default function TalentRows({talentNames, selected = [], toggleSelected}){
    const [open, setOpen] = useState(null);
    const detail = useRef(null);

    // On a phone, opening a talent can push its description off the screen
    useEffect(() => {
        detail.current?.scrollIntoView({block: "nearest"});
    }, [open]);

    // Without toggleSelected there is nothing to select, and the talents get a copy button instead
    function getSelectProps(index){
        return toggleSelected ? {isSelected: selected.includes(index), onSelect: () => toggleSelected(index)} : {};
    }

    return (
        <section className="talent-rows">
            {rowCosts.map((cost, row) => {
                const start = row * rowLength;
                const openHere = open !== null && Math.floor(open / rowLength) === row ? talentNames[open] : null;
                return (
                    <Fragment key={cost}>
                        <div className="row-cost"><b>{cost}</b> XP</div>
                        {talentNames.slice(start, start + rowLength).map((name, column) => {
                            const index = start + column;
                            const isOpen = open === index;
                            return <Talent key={index} name={name} description={getTalentDescription(name)} isOpen={isOpen} onToggle={() => setOpen(isOpen ? null : index)} {...getSelectProps(index)}/>
                        })}
                        {openHere ? (
                            <div className="sheet talent-detail" ref={detail}>
                                {toggleSelected ? <TalentCheckbox name={openHere} {...getSelectProps(open)}/> : <b>{openHere}</b>}
                                <p>{getTalentDescription(openHere)}</p>
                                {toggleSelected ? null : <CopyButton key={open} text={getTalentDescription(openHere)} name={openHere}/>}
                            </div>
                        ) : null}
                    </Fragment>
                )
            })}
        </section>
    )
}
