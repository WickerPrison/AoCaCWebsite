import {Fragment, useEffect, useRef, useState} from 'react';
import Talent from './talent';
import CopyButton from '../../components/copyButton';

const rowCosts = [5, 10, 15, 20, 25];
const rowLength = 4;

export default function TalentRows({talentNames, getDescription}){
    const [open, setOpen] = useState(null);
    const detail = useRef(null);

    // On a phone, opening a talent can push its description off the screen
    useEffect(() => {
        detail.current?.scrollIntoView({block: "nearest"});
    }, [open]);

    return (
        <section id="tree">
            {rowCosts.map((cost, row) => {
                const start = row * rowLength;
                const openHere = open !== null && Math.floor(open / rowLength) === row ? talentNames[open] : null;
                return (
                    <Fragment key={cost}>
                        <div className="row-cost"><b>{cost}</b> XP</div>
                        {talentNames.slice(start, start + rowLength).map((name, column) => {
                            const index = start + column;
                            const isOpen = open === index;
                            return <Talent key={index} name={name} description={getDescription(name)} isOpen={isOpen} onToggle={() => setOpen(isOpen ? null : index)}/>
                        })}
                        {openHere ? (
                            <div className="sheet talent-detail" ref={detail}>
                                <b>{openHere}</b>
                                <p>{getDescription(openHere)}</p>
                                <CopyButton key={open} text={getDescription(openHere)} name={openHere}/>
                            </div>
                        ) : null}
                    </Fragment>
                )
            })}
        </section>
    )
}
