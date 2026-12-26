import FixedHeader from "../components/headerComponents/fixedHeader";
import PageHeading from "../components/headerComponents/pageHeading";
import Table from "../components/table/table";
import {races} from "../data/races"

const tableData = {
    title:"Races",
    column1: ["Agility", "Brawn", "Cunning"],
    column2: ["Intellect", "Presence", "Willpower"],
    description: "Abilities"
}

export default function Races(){

    return (
        <main className="restyled">
            <FixedHeader/>
            <PageHeading title={"Races"}/>
            <Table showTitle={false} tableData={tableData} contentData={races}/>
        </main>
    )
}