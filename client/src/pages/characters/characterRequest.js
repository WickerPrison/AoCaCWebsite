import auth from '../../utils/auth';
import getUrl from '../../utils/getUrl';

let lastRequest = Promise.resolve();

// Returns the server's answer as data, or a message to show as error.
// Each request waits for the one before it, so that the list of characters can't load before a change is saved.
export default function characterRequest(method, id, body){
    lastRequest = lastRequest.then(() => sendRequest(method, id, body));
    return lastRequest;
}

async function sendRequest(method, id = "", body){
    try{
        const response = await fetch(getUrl() + '/api/characters/' + id, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': "token " + auth.getToken()
            },
            body: JSON.stringify(body),
            // Lets a save finish after the tab is closed
            keepalive: true
        });

        if(response.ok) return {data: await response.json(), error: ""};
        if(response.status == 400) return {data: null, error: "One of the values isn't allowed."};
        if(response.status == 401) return {data: null, error: "Your login has expired. Please log in again."};
        if(response.status == 403) return {data: null, error: "One of the attacks is now private. Remove it from the character."};
        if(response.status == 404) return {data: null, error: "That character could not be found."};
        return {data: null, error: "Something went wrong. Please try again."};
    }
    catch(err){
        console.log(err);
        return {data: null, error: "The server could not be reached. Please try again."};
    }
}
