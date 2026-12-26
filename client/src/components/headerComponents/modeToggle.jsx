import {useState} from 'react';

// Switches between light and dark mode. The choice is saved in this browser, and index.html reads it before the page is drawn.
export default function ModeToggle(){
    const [mode, setMode] = useState(document.documentElement.dataset.mode);
    const other = mode == "dark" ? "light" : "dark";

    function change(){
        document.documentElement.dataset.mode = other;
        setMode(other);
        try{ localStorage.setItem('mode', other); } catch{ /* storage is blocked, so the choice lasts until the page is reloaded */ }
    }

    return (
        <button className="bar-button mode-toggle" onClick={change} aria-label={`Switch to ${other} mode`} title={`Switch to ${other} mode`}>
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {mode == "dark"
                    ? <><circle cx="10" cy="10" r="3.7"/><path d="M10 1.6v2M10 16.4v2M1.6 10h2M16.4 10h2M4.1 4.1l1.4 1.4M14.5 14.5l1.4 1.4M4.1 15.9l1.4-1.4M14.5 5.5l1.4-1.4"/></>
                    : <path d="M17.2 11.9A7.5 7.5 0 1 1 8.1 2.8a5.9 5.9 0 0 0 9.1 9.1z"/>}
            </svg>
        </button>
    )
}
