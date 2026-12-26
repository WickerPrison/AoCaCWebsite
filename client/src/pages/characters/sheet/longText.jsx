import {useLayoutEffect, useRef, useState} from 'react';
import Field from './field';

// How many lines show while the text is collapsed. The number of lines in equipmentTab.css has to match.
const collapsedLines = 2;

// Text that only shows its first lines until the player expands it
export default function LongText({label, text, className = ""}){
    const [expanded, setExpanded] = useState(false);
    const [isLong, setIsLong] = useState(false);
    const output = useRef(null);

    // How many lines the text takes depends on the width it gets, so it's counted again when that changes
    useLayoutEffect(() => {
        function countLines(){
            const {lineHeight} = getComputedStyle(output.current);
            setIsLong(Math.round(output.current.scrollHeight / parseFloat(lineHeight)) > collapsedLines);
        }
        countLines();
        const observer = new ResizeObserver(countLines);
        observer.observe(output.current);
        return () => observer.disconnect();
    }, [text]);

    return (
        <div className={`long-text ${className}`}>
            <Field label={label}>
                <output ref={output} className={expanded ? "" : "collapsed"}>{text}</output>
            </Field>
            {isLong ? <button type="button" className="show-more" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? "Show less" : "Show more"}</button> : null}
        </div>
    );
}
