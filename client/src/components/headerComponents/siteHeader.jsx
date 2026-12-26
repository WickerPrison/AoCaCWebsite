import './siteHeader.css';
import {useEffect, useRef, useState} from 'react';
import {Link} from 'react-router-dom';
import SignInButton from './signInButton';
import ModeToggle from './modeToggle';
import PageLink from '../pageLink';
import ClassLink from '../classLink';
import {resources, characterCreation, equipment, scholarly, classes} from '../../pages/home/siteMap';

const groups = [
    {title: "Resources", entries: resources},
    {title: "Character Creation", entries: characterCreation},
    {title: "Equipment", entries: equipment},
    {title: "Scholarly Magic", entries: scholarly}
];

export default function SiteHeader({entries}){
    const [open, setOpen] = useState(false);
    const top = useRef(null);
    const close = () => setOpen(false);

    useEffect(() => {
        if(!open) return;
        const onKey = evt => { if(evt.key === "Escape") close(); };
        const onDown = evt => { if(!top.current.contains(evt.target)) close(); };
        document.addEventListener("keydown", onKey);
        document.addEventListener("pointerdown", onDown);
        return () => {
            document.removeEventListener("keydown", onKey);
            document.removeEventListener("pointerdown", onDown);
        };
    }, [open]);

    function goTo(evt, link){
        evt.preventDefault();
        (document.querySelector(link + " .tier-heading") ?? document.querySelector(link))?.scrollIntoView();
    }

    return (
        <div className={`site-top ${entries ? "with-sections" : ""}`} ref={top}>
            <header className="site-header">
                <Link className="site-name" to="/"><img src={"/Dice/ProficiencyConquest.png"} alt=""/><span>Age of Conquest and Calamity</span></Link>
                <ModeToggle/>
                <button className="bar-button" aria-expanded={open} onClick={() => setOpen(!open)}>
                    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">{open ? <path d="M4 4l12 12M16 4L4 16"/> : <path d="M2 5h16M2 10h16M2 15h16"/>}</svg>
                    Menu
                </button>
                <SignInButton className="bar-button bar-login"/>
            </header>
            {entries ? (
                <nav className="section-nav" aria-label="On this page">
                    {entries.map(entry => <a key={entry.label} href={entry.link} onClick={evt => goTo(evt, entry.link)}>{entry.label}</a>)}
                </nav>
            ) : null}
            {open ? (
                <nav className="site-menu" aria-label="All pages">
                    <div className="menu-groups">
                        {groups.map(group => (
                            <section key={group.title}>
                                <h2>{group.title}</h2>
                                <ul>{group.entries.map(entry => <li key={entry.label}><PageLink entry={entry} onClick={close}/></li>)}</ul>
                            </section>
                        ))}
                        <div className="menu-classes">
                            <h2>Classes</h2>
                            {classes.map(field => (
                                <section key={field.fieldName}>
                                    <h3>{field.fieldName}</h3>
                                    <ul>{field.classes.map(name => <li key={name}><ClassLink name={name} onClick={close}/></li>)}</ul>
                                </section>
                            ))}
                        </div>
                        <div className="menu-login" onClick={close}><SignInButton className="btn btn-quiet"/></div>
                    </div>
                </nav>
            ) : null}
        </div>
    )
}
