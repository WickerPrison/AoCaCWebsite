import FixedHeader from "../components/headerComponents/fixedHeader";
import PageHeading from "../components/headerComponents/pageHeading";
import Table from "../components/table/table";
import {abilities} from "../data/abilities"

const tableData = {
    title:"Abilities"
}

export default function Abilities(){

    return (
        <main className="restyled">
            <FixedHeader/>
            <PageHeading title={"Abilities"}/>
            <Table showTitle={false} tableData={tableData} contentData={abilities}/>
        </main>
    )
}