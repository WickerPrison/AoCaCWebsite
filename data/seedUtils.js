const {sheetUrl} = require('../server/seeders/getData');
const fs = require('fs');

function parseSheets(data){
    data = JSON.parse(data.substring(47).slice(0, -2));
    var output = [];
    for(var i = 1; i < data.table.rows.length; i++){
        var outputEntry = {};
        for(var j = 0; j < data.table.cols.length; j++){
            if(data.table.rows[i].c[j] == null || data.table.rows[i].c[j].v == null){
                outputEntry[data.table.rows[0].c[j].v] = "";
            }
            else{
                outputEntry[data.table.rows[0].c[j].v] = data.table.rows[i].c[j].v;
            }
        }
        output[i-1] = outputEntry;
    }

    return output;
}

async function getData(tabName){
    try{
        let data = await fetch(sheetUrl + tabName);
        data = await data.text();
        return parseSheets(data);
    }
    catch(err){
        console.error(err);
    }
}

async function standardWrite(filename, varName, data){
    let output = JSON.stringify(data, null, '\t');
    output = output.replaceAll("’", "'");
    output = "export const " + varName +  " = " + output;
    fs.writeFile(filename, output, () => {});
}

// The number of a property, such as "2" for "Accurate 2", or blank when the text doesn't have it
function getPropertyValue(properties, name){
    return properties.match(new RegExp(`\\b${name} (\\d+)`))?.[1] ?? "";
}

// Fills in what the site applies by itself, from the Properties text of a weapon or attack
function addProperties(row){
    row.Finesse = row.Properties.includes("Finesse");
    row.Underpowered = row.Properties.includes("Underpowered");
    row.Unwieldy = row.Properties.includes("Unwieldy");
    // The Attacks tab also has a column for Accurate, which counts when the text has no number for it
    row.Accurate = getPropertyValue(row.Properties, "Accurate") || row.Accurate || "";
    row.Inaccurate = getPropertyValue(row.Properties, "Inaccurate");
}

module.exports = {getData, standardWrite, addProperties}
