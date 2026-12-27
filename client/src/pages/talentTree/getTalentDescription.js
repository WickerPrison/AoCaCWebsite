import {talents} from '../../data/talents';

// Talents such as "Skill Mastery: Stealth" share one description, which has a blank in place of the skill
const sharedDescriptions = ["Skill Proficiency", "Skill Mastery", "Mastered Spell"];

export default function getTalentDescription(talentName){
    const shared = sharedDescriptions.find(name => talentName.includes(name));
    const name = shared ? `${shared}: ___` : talentName;
    return talents.find(talent => talent.Name === name).Description;
}
