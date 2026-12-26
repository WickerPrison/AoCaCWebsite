import EditAttack from './editAttack';
import FormSection from './formSection';
import useAttackFields from './useAttackFields';

export default function CreateAttack(){
    const {getStates, resetStates, createAttack} = useAttackFields();

    return (
        <form id="create-attack" onSubmit={e => e.preventDefault()}>
            <FormSection title="New Attack">
                <EditAttack getStates={getStates}/>
                <div className="form-actions">
                    <button type="button" className="btn btn-main" onClick={e => createAttack(e, resetStates)}>Submit</button>
                </div>
            </FormSection>
        </form>
    )
}
