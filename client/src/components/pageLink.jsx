import {Link} from 'react-router-dom';
import auth from '../utils/auth';

// A link to a page. Pages that need an account lead to the login page when nobody is signed in.
export default function PageLink({entry, ...rest}){
    const locked = entry.loggedIn && !auth.loggedIn();
    return <Link to={locked ? "/Login" : entry.link} {...rest}>{entry.label}</Link>
}
