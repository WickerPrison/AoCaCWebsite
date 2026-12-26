import './copyButton.css';
import {useEffect, useState} from 'react';

const states = {
    ready: {hint: "Copy description", icon: <><rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M13 7V4.5A1.5 1.5 0 0 0 11.5 3h-7A1.5 1.5 0 0 0 3 4.5v7A1.5 1.5 0 0 0 4.5 13H7"/></>},
    copied: {hint: "Copied", icon: <path d="M3.5 10.5l4.5 4.5 8.5-10"/>},
    failed: {hint: "Copying didn't work. Select the text instead", icon: <path d="M5 5l10 10M15 5L5 15"/>}
};

// Copies a text, and shows for a moment whether that worked
export default function CopyButton({text, name}){
    const [state, setState] = useState("ready");

    useEffect(() => {
        if(state === "ready") return;
        const timer = setTimeout(() => setState("ready"), 1800);
        return () => clearTimeout(timer);
    }, [state]);

    async function copy(){
        try{
            await navigator.clipboard.writeText(text);
            setState("copied");
        }
        catch(err){
            setState("failed");
        }
    }

    const {hint, icon} = states[state];
    return (
        <button className={`copy-button ${state}`} title={hint} aria-label={`${hint}: ${name}`} onClick={copy}>
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icon}</svg>
        </button>
    )
}
