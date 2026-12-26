import {useEffect, useRef, useState} from 'react';
import CopyButton from '../../components/copyButton';

// Marks where a long word may break with a hyphen on a phone, because browsers don't hyphenate capitalized words themselves
const wordEndings = /(\w{4})(dimensional|formation|tion|man|sensory|guishable|able|natural|tative|pedia|magician|logist|thetical|retical|duggery|mance|ference|ature|librium|dinated|casting|master|butt|ciency|aging)/;

function addBreaks(name){
    return name.replace(/\w{11,}/g, word => word.replace(wordEndings, "$1\u00AD$2"));
}

// One tile of the tree. On a computer it holds the name and description as plain text, so both can be selected and copied,
// and a button shows the rest of a long description. On a phone the whole tile is a button with only the name,
// and a tap opens the description under the row.
export default function Talent({name, description, isOpen, onToggle}){
    const text = useRef(null);
    const [isCut, setIsCut] = useState(false);

    // Finds out whether the description is longer than the tile shows
    useEffect(() => {
        if(isOpen) return;
        const measure = () => {
            if(text.current) setIsCut(text.current.scrollHeight > text.current.clientHeight + 1);
        };
        const observer = new ResizeObserver(measure);
        observer.observe(text.current);
        document.fonts.ready.then(measure);
        return () => observer.disconnect();
    }, [isOpen, description]);

    return (
        <div className={`sheet talent ${isOpen ? "is-open" : ""}`}>
            <button className="talent-open" aria-expanded={isOpen} onClick={onToggle}>{addBreaks(name)}</button>
            <b className="talent-name">{name}</b>
            <p className="talent-text" ref={text}>{description}</p>
            <CopyButton text={description} name={name}/>
            {isCut ? <button className="talent-more" aria-expanded={isOpen} onClick={onToggle}>{isOpen ? "Show less" : "Show all"}</button> : null}
        </div>
    )
}
