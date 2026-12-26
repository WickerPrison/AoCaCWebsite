import './tooltipText.css'
import {useRef} from 'react'
import {Link} from 'react-router-dom'

export default function TooltipText({displayText, tooltipText, link=null}){
    const tooltip = useRef(null);

    // Moves an opened box sideways when it would run off the edge of the window
    function keepOnScreen(){
        const box = tooltip.current;
        box.style.marginLeft = "";
        const {left, right} = box.getBoundingClientRect();
        const edge = document.documentElement.clientWidth - 12;
        if(right > edge) box.style.marginLeft = `${edge - right}px`;
        else if(left < 12) box.style.marginLeft = `${12 - left}px`;
    }

    function getLink(){
        return <Link className="tooltip-link" to={link.link}>{link.text}</Link>
    }
    
    if(Array.isArray(tooltipText)){
        return (
            <span className="tooltip-text" tabIndex="0" onMouseEnter={keepOnScreen} onFocus={keepOnScreen} data-content={tooltipText}>
                {displayText}
                <div className="tooltip" ref={tooltip}>
                    {tooltipText.map((entry, index) => {
                        return <div key={index} >{entry}</div>
                    })}
                    <span>{link? getLink(): null}</span>
                </div>
            </span>
        )
    }
    else{
        return (
            <span className="tooltip-text" tabIndex="0" onMouseEnter={keepOnScreen} onFocus={keepOnScreen} data-content={tooltipText}>
                {displayText}
                <div className="tooltip" ref={tooltip}>
                    <div>{tooltipText}</div>
                    <span>{link? getLink(): null}</span>
                </div>
            </span>
        )
    }
}