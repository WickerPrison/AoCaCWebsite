import '../../components/table/table.css';
import './criticalInjuries.css';
import FixedHeader from "../../components/headerComponents/fixedHeader";
import PageHeading from "../../components/headerComponents/pageHeading";
import Loading from "../../components/loading";
import {useState, useEffect} from 'react';
import getUrl from '../../utils/getUrl';
import {criticalInjuries} from '../../data/criticalInjuries';

// The deadliest result has no severity number
function Severity({value}){
    return <b className={`severity severity-${value || "death"}`}>{value || "–"}</b>
}

export default function CriticalInjuries(){
    let [injuries, setInjuries] = useState([]);
    let [result, setResult] = useState(0);
    let [vicious, setVicious] = useState(0);
    let [rolledCrit, setRolledCrit] = useState({
        Name: "Minor Nick",
        Severity: "3",
        Effect: "The target takes 1 damage (ignoring Damage Reduction)."
    })

    useEffect(() => {
        // async function getData(){
        //     try{
        //         const response = await fetch(getUrl() + '/api/data/crits', {
        //             method: 'GET',
        //             headers: { 'Content-Type': 'application/json' }
        //         })
    
        //         const data = await response.json();
        //         for(let i = 0; i < data.length; i++){
        //             let string = "";
        //             if(data[i].d100min == -1){
        //                 string += 1;
        //             }
        //             else string += data[i].d100min;
                    
        //             if(data[i].d100max == -1){
        //                 string += "+";
        //             }
        //             else{
        //                 string += "-" + data[i].d100max;
        //             }
    
        //             data[i].d100 = string;
        //         }
        //         setInjuries(data);
        //     }
        //     catch(err){
        //         console.log(err);
        //     }
        // }
        // getData();

        const data = criticalInjuries;
        for(let i = 0; i < data.length; i++){
            let string = "";
            if(data[i].d100min == -1){
                string += 1;
            }
            else string += data[i].d100min;
            
            if(data[i].d100max == -1){
                string += "+";
            }
            else{
                string += "-" + data[i].d100max;
            }

            data[i].d100 = string;
        }
        setInjuries(data);
    },[])

    function rollCrit(){
        const randInt = Math.floor(Math.random() * 100) + 1;
        setResult(randInt);
        setRolledCrit(getCrit(Number(vicious) + Number(randInt))) 
    }

    function updateVicious(newValue){
        setVicious(newValue);
        setRolledCrit(getCrit(Number(newValue) + Number(result)));
    }

    function getCrit(value){
        if(value < 1){
            return injuries[0];
        }

        let crit = injuries.find((injury) => {
            return value <= Number(injury.d100max);
        })

        if(crit){
            return crit;
        }
        else{
            return injuries[injuries.length - 1]
        }
    }

    if(injuries.length <= 0){
        return (
            <main className="restyled">
                <FixedHeader/>
                <PageHeading title="Critical Injuries"/>
                <Loading/>
            </main>
        )
    }
    else{
        return (
            <main id="crit" className="restyled">
                <FixedHeader/>
                <PageHeading title="Critical Injuries"/>

                <div className="crit-holder">
                    <section className="sheet roll-info">
                        <div className="sheet-cap"><h2>Roll Crit</h2></div>
                        <dl>
                            <dt>Result</dt><dd>{result}</dd>
                            <dt><label htmlFor="crit-modifier">Modifier</label></dt><dd><input id="crit-modifier" type="number" step="10" value={vicious} onChange={e => updateVicious(e.target.value)}/></dd>
                            <dt>Total</dt><dd><b>{Number(result) + Number(vicious)}</b></dd>
                        </dl>
                        <button className="btn btn-main" onClick={rollCrit}>Roll</button>
                    </section>
                    <section className="sheet crit-info">
                        <div className="sheet-cap"><h2>{rolledCrit.Name}</h2><span className="cap-note">Severity <Severity value={rolledCrit.Severity}/></span></div>
                        <p>{rolledCrit.Effect}</p>
                    </section>
                </div>

                <section className="sheet data-table crit-table">
                    <table>
                        <thead><tr><th scope="col">d100</th><th scope="col">Name</th><th scope="col" className="number">Severity</th><th scope="col">Effects</th></tr></thead>
                        <tbody>
                            {injuries.map((injury, index) => (
                                <tr key={index}>
                                    <td data-label="d100" className="nowrap">{injury.d100}</td>
                                    <th scope="row">{injury.Name}</th>
                                    <td data-label="Severity" className="number"><Severity value={injury.Severity}/></td>
                                    <td className="description">{injury.Effect}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>
            </main>
        )
    }
}