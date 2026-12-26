import Auth from "../../utils/auth";
import {Link} from 'react-router-dom';

export default function SignInButton({className = "bar-button"}){
    if(Auth.loggedIn()){
        return <button className={className} onClick={() => Auth.logout()}>Log Out</button>
    }
    return <Link className={className} to="/Login">Login/Sign Up</Link>
}
