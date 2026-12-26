import FixedHeader from "../components/headerComponents/fixedHeader";
import PageHeading from "../components/headerComponents/pageHeading";
import Table from "../components/table/table";
import { useEffect, useState } from 'react';
import Loading from "../components/loading";
import getUrl from "../utils/getUrl";
import {equipment} from "../data/equipment";

const tableData = {
    title:"General Equipment",
    column1: ["Material", "Encumbrance"],
    column2: ["Price", "Rarity"]
}

export default function GeneralEquipment(){
    let [equipmentList, setEquipmentList] = useState(equipment.general);

    return (
        <main className="restyled">
            <FixedHeader/>
            <PageHeading title="General Equipment"/>
            {equipmentList.length > 0 ? <Table showTitle={false} tableData={tableData} contentData={equipmentList}/> : <Loading/>}
        </main>
    )
}