import StaticHeader from "../../components/headerComponents/staticHeader";
import {useState} from 'react';
import Auth from '../../utils/auth';
import getUrl from "../../utils/getUrl";
import './login.css';

export default function Login(){
    const [signUp, setSignUp] = useState(false);
    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    console.log(process.env.NODE_ENV);

    const Submit = async (evt) => {
        evt.preventDefault();

        if(signUp){
            if(password.length < 5){
                alert("Password must be at least 5 characters long");
                return;
            }

            const emailValidation = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,4}$/;
            if(!emailValidation.test(email)){
                alert("Invalid email address");
                return;
            }

            const response = await fetch(getUrl() + '/api/users', {
                method: 'POST',
                mode: 'cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: email,
                    username: username,
                    password: password
                })
            })

            if(response.ok){
                const token = await response.json();
                if(token == "In use"){
                    alert("Email or username already in use");
                    return;
                }
                Auth.login(token);
            }
            else{
                alert(response.statusText);
            }
        }
        else{
            const response = await fetch(getUrl() + '/api/users/login', {
                method: 'POST',
                mode: 'cors',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: username,
                    password: password
                })
            })

            if(response.ok){
                const token = await response.json();
                if(token == "Auth Error"){
                    alert("Incorrect username or password");
                    return;
                }
                Auth.login(token);
            }
            else{
                alert(response.statusText);
            }
        }
    }

    const title = signUp ? "Sign Up" : "Log In";

    return (
        <main id="login">
            <StaticHeader></StaticHeader>
            <form className="sheet login-sheet" onSubmit={evt => Submit(evt)}>
                <div className="sheet-cap"><h1>{title}</h1></div>
                {signUp ? 
                <label>Email
                    <input type="text" inputMode="email" autoComplete="email" value={email} onChange={evt => setEmail(evt.target.value)}/>
                </label>
                :null}
                <label>Username
                    <input type="text" autoComplete="username" value={username} onChange={evt => setUsername(evt.target.value)}/>
                </label>
                <label>Password
                    <input type="password" autoComplete={signUp ? "new-password" : "current-password"} value={password} onChange={evt => setPassword(evt.target.value)}/>
                </label>
                <button className="btn btn-main">{title}</button>
                <p>{signUp ? "Already have an account?" : "Don't have an account yet?"} <button type="button" className="switch-form" onClick={() => setSignUp(!signUp)}>{signUp ? "Log in" : "Sign up"}</button></p>
            </form>
        </main>
    )
}
