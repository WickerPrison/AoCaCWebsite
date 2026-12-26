import {Navigate} from 'react-router-dom';
import auth from '../utils/auth';

// Shows the page inside it only when someone is logged in. Everyone else is sent to the login page.
export default function RequireLogin({children}){
    if(!auth.loggedIn()) return <Navigate to="/Login" replace/>;
    return children;
}
