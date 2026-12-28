import {useEffect} from 'react';
import auth from './auth';
import apiRequest from './apiRequest';

const minute = 60 * 1000;
// A login lasts 2 hours, so this renews it long before it runs out
const renewAfter = 15 * minute;
// After a failed try, such as without internet, not every click should try again
const waitBetweenTries = minute;

// Keeps someone logged in while they use the site. Clicking and typing count as using it.
export default function useRenewLogin(){
    useEffect(() => {
        let lastTry = 0;

        async function onUse(){
            if(!auth.loggedIn()) return;
            const token = auth.getToken();
            const age = Date.now() - auth.getProfile().iat * 1000;
            if(age < renewAfter || Date.now() - lastTry < waitBetweenTries) return;

            lastTry = Date.now();
            const {data} = await apiRequest('POST', '/api/users/renew');
            // Someone may have logged out or switched accounts in another tab in the meantime
            if(data && auth.getToken() === token) auth.updateToken(data);
        }

        document.addEventListener("pointerdown", onUse);
        document.addEventListener("keydown", onUse);
        return () => {
            document.removeEventListener("pointerdown", onUse);
            document.removeEventListener("keydown", onUse);
        };
    }, []);
}
