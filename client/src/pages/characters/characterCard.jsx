import {Link} from 'react-router-dom';

export default function CharacterCard({character, onDelete}){
    // A race or class that hasn't been chosen is blank, so it's left out
    const details = [character.race, character.classes.join(" / "), `${character.xp} XP`].filter(Boolean).join(", ");

    return (
        <article className="sheet character-card">
            <h2 className="sheet-cap"><Link to={`/Characters/${character._id}`}>{character.name}</Link></h2>
            <div className="character-details">
                <p>{details}</p>
                <button className="btn btn-quiet delete-button" aria-label={`Delete ${character.name}`} onClick={onDelete}>Delete</button>
            </div>
        </article>
    );
}
