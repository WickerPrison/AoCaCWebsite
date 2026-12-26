// A checkbox with its label. Clicking either one switches it.
export default function CheckField({label, checked, onChange}){
    return (
        <label className="check-field">
            <button type="button" className={`checkbox ${checked ? "show-check" : ""}`} aria-pressed={checked} onClick={onChange}>{"✔"}</button>
            <span>{label}</span>
        </label>
    )
}
