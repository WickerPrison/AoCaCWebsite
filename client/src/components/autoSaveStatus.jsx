import './autoSaveStatus.css';
import {SaveStatus} from '../utils/useAutoSave';

// Says whether the changes on a page are saved. autoSave is what useAutoSave returns, and problem is anything else that keeps changes from being saved.
export default function AutoSaveStatus({autoSave, problem = ""}){
    const {status, error, saveNow} = autoSave;
    const failed = status === SaveStatus.FAILED;
    const shownProblem = failed ? `Not saved. ${error}` : problem;
    const progress = status === SaveStatus.WAITING ? "Saving…" : "All changes saved";

    return (
        <div className={`save-status ${shownProblem ? "save-problem" : ""}`}>
            <p role="status">{shownProblem || progress}</p>
            {failed ? <button type="button" className="btn btn-quiet" onClick={saveNow}>Try Again</button> : null}
        </div>
    )
}
