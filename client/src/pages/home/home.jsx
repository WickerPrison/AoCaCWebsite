import './home.css';
import FixedHeader from '../../components/headerComponents/fixedHeader';
import PageLink from '../../components/pageLink';
import ClassLink from '../../components/classLink';
import {resources, characterCreation, equipment, scholarly, classes} from './siteMap';

// Shown exactly as drawn, each die in its real color
const dice = [
    {name: "BoostAdv", square: true},
    {name: "AbilitySuc"},
    {name: "ProficiencyConquest", large: true},
    {name: "ChallengeCalamity", large: true},
    {name: "DifficultyFail"},
    {name: "PenaltyDis", square: true}
];

const lists = [
    {title: "Character Creation", entries: characterCreation},
    {title: "Equipment", entries: equipment},
    {title: "Scholarly Magic", entries: scholarly}
];

export default function Home() {
    return (
        <main id="home">
            <FixedHeader/>
            <section className="hero">
                <h1>Age of Conquest and Calamity</h1>
                <div className="hero-dice">
                    {dice.map(die => <img key={die.name} className={`${die.large ? "large" : ""} ${die.square ? "square" : ""}`} src={`/Dice/${die.name}.png`} alt=""/>)}
                </div>
            </section>

            <h2>Resources</h2>
            <ul className="tiles">
                {resources.map(entry => <li key={entry.label}><PageLink entry={entry} className={`sheet tile ${entry.monsters ? "monsters" : ""}`}/></li>)}
            </ul>

            <dl className="sheet link-rows">
                {lists.map(list => (
                    <div key={list.title}>
                        <dt>{list.title}</dt>
                        <dd>{list.entries.map(entry => <PageLink key={entry.label} entry={entry}/>)}</dd>
                    </div>
                ))}
            </dl>

            <h2>Classes</h2>
            <div className="class-lists">
                {classes.map(field => (
                    <section key={field.fieldName} className="sheet link-list">
                        <div className="sheet-cap"><h3>{field.fieldName}</h3></div>
                        <ul>{field.classes.map(name => <li key={name}><ClassLink name={name}/></li>)}</ul>
                    </section>
                ))}
            </div>
        </main>
    );
}
