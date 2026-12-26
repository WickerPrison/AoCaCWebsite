import './rollerResult.css';

export default function RollerResult({result, label, picture}){
    return(
        <div className="output-element">
            {picture ? <img src={`/Dice/${picture}.png`} alt=""/> : null}
            <b>{result}</b>
            <span>{label}</span>
        </div>
    )
}
