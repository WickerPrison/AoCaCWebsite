import Picker from '../../components/checklist/picker';
import DieInput from '../../components/dieInput';

export default function TalentsSelector({options, currentOptions, setOptions, showMenu, setShowMenu}){
    const getRanks = (option) => {
        let index = currentOptions.findIndex(talent => talent.Name == option.Name);
        if(index < 0) return 0;
        return currentOptions[index].ranks;
    }

    const updateTalents = (ranks, option) => {
        let temp = currentOptions.slice();
        let index = temp.findIndex(talent => talent.Name == option.Name);

        if(ranks == 0){
            if(index >= 0) temp.splice(index, 1);
        }
        else{
            if(index < 0){
                let optionClone = structuredClone(option);
                optionClone.ranks = ranks;
                temp.push(optionClone);
            }
            else{
                temp[index].ranks = ranks;
            }
        }
        setOptions(temp);
    }

    if(!showMenu) return null;

    return(
        <Picker title="Talents" onClose={() => setShowMenu(false)}>
            <div className="picker-list">
                {options.map(option => (
                    <div className="picker-entry" key={option.Name}>
                        <DieInput label={option.Name} max={Number(option.Stacks) || Infinity} value={getRanks(option)} onChange={ranks => updateTalents(ranks, option)}/>
                        <p>{option.Description}</p>
                    </div>
                ))}
            </div>
        </Picker>
    )
}
