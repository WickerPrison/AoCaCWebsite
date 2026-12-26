import {Link} from 'react-router-dom';

export default function ClassLink({name, onClick, ...rest}){
    function choose(){
        sessionStorage.setItem('className', name);
        if(onClick) onClick();
    }
    return <Link to="/TalentTree" state={{className: name}} onClick={choose} {...rest}>{name}</Link>
}
