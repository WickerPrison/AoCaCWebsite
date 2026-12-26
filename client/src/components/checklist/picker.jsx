import './checklist.css';
import {useEffect, useRef} from 'react';

// A box over the page with a long list to choose from. Escape, the X and Done all close it.
export default function Picker({title, onClose, children}){
    const dialog = useRef(null);
    const close = () => dialog.current.close();

    useEffect(() => {
        if(!dialog.current.open) dialog.current.showModal();
    }, []);

    return (
        <dialog className="sheet picker" aria-label={title} ref={dialog} onClose={onClose}>
            <div className="sheet-cap">
                <h2>{title}</h2>
                <button type="button" className="close-button" aria-label="Close" onClick={close}>✕</button>
            </div>
            <div className="picker-body">{children}</div>
            <div className="picker-actions">
                <button type="button" className="btn btn-main" onClick={close}>Done</button>
            </div>
        </dialog>
    )
}
