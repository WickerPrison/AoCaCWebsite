// One number in the strip at the top of a stat block. In the encounter builder HP, Temp HP and Stamina can be edited. Temp HP has no maximum, so it has no value.
export default function Vital({label, value, current, onChange}){
    return (
        <div className="vital">
            <span className="vital-label">{label}</span>
            {current === undefined
            ? <b>{value}</b>
            : <span className="vital-edit"><input aria-label={label} type="number" min={0} value={current} onChange={e => onChange(e.target.value)}/>{value === undefined ? null : `/${value}`}</span>}
        </div>
    )
}
