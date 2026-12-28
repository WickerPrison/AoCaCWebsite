import {useCallback, useEffect, useRef, useState} from 'react';

// How long to wait after the last change, so that typing a word is one save instead of one per letter
const delay = 800;

export const SaveStatus = {
    SAVED: "saved",
    WAITING: "waiting",
    FAILED: "failed"
};

// Sends changes to the server shortly after they are made.
// sendChanges does the sending and returns {error}. It has to stay the same function between redraws, because a new one makes unsent changes save right away.
export default function useAutoSave(sendChanges){
    const [status, setStatus] = useState(SaveStatus.SAVED);
    const [error, setError] = useState("");
    // Refs instead of state, because changing these shouldn't redraw the page
    const unsent = useRef({});
    const timer = useRef(null);
    const sending = useRef(false);

    const saveNow = useCallback(async () => {
        clearTimeout(timer.current);
        // One save at a time, so that an older one can't arrive last
        if(sending.current) return;

        sending.current = true;
        while(Object.keys(unsent.current).length > 0){
            const changes = unsent.current;
            unsent.current = {};
            setStatus(SaveStatus.WAITING);
            const {error} = await sendChanges(changes);
            if(error){
                // Kept for the next try, unless the same field was changed again in the meantime
                unsent.current = {...changes, ...unsent.current};
                sending.current = false;
                setError(error);
                setStatus(SaveStatus.FAILED);
                return;
            }
        }
        sending.current = false;
        setStatus(SaveStatus.SAVED);
    }, [sendChanges]);

    // changes holds only the fields that changed, such as {race: "Human"}
    function save(changes){
        unsent.current = {...unsent.current, ...changes};
        setStatus(SaveStatus.WAITING);
        clearTimeout(timer.current);
        timer.current = setTimeout(saveNow, delay);
    }

    // Leaving saves right away instead of waiting, whether to another tab, another page of the site, or by closing the tab
    useEffect(() => {
        function onHide(){
            if(document.visibilityState === "hidden") saveNow();
        }
        document.addEventListener("visibilitychange", onHide);
        return () => {
            document.removeEventListener("visibilitychange", onHide);
            saveNow();
        };
    }, [saveNow]);

    // The browser asks before closing the tab if that would lose changes
    useEffect(() => {
        function onClose(evt){
            const canStillSave = !sending.current && status !== SaveStatus.FAILED;
            if(Object.keys(unsent.current).length > 0 && !canStillSave) evt.preventDefault();
        }
        window.addEventListener("beforeunload", onClose);
        return () => window.removeEventListener("beforeunload", onClose);
    }, [status]);

    return {save, saveNow, status, error};
}
