// A label above whatever goes in the field. Everything besides the label is passed on to the input.
export default function Field({label, children, className = "", ...rest}){
    return (
        <label className={`sheet-field ${className}`}>
            <span className="sheet-label">{label}</span>
            {children ?? <input type="text" {...rest}/>}
        </label>
    );
}
