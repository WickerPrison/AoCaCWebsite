

export default function FlexibleTextarea({input, setOutput, classNames = "", id}){
    function adjustSize(e){
        e.target.style.height = 'inherit';
        e.target.style.height = e.target.scrollHeight + 'px';
    }

    return(
        <textarea id={id} className={`large-text-input ${classNames}`} value={input} onChange={e => {setOutput(e.target.value); adjustSize(e)}}></textarea>
    )
}