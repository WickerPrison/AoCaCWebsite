export default function ResultDie({dieName, squareDie}){
    return <img className={squareDie ? "square-die" : ""} src={`/Dice/${dieName}.png`} alt={dieName}/>
}
