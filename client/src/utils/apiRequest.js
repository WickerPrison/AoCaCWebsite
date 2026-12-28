import auth from './auth';
import getUrl from './getUrl';

const defaultMessages = {
    400: "One of the values isn't allowed.",
    401: "Your login has expired. Please log in again."
};

let lastRequest = Promise.resolve();

// Returns the server's answer as data, or a message to show as error. messages adds to or replaces the ones above.
// Each request waits for the one before it, so that a page can't load before a change made on it is saved.
export default function apiRequest(method, path, body, messages){
    lastRequest = lastRequest.then(() => sendRequest(method, path, body, {...defaultMessages, ...messages}));
    return lastRequest;
}

async function sendRequest(method, path, body, messages){
    try{
        const response = await fetch(getUrl() + path, {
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
        return {data: null, error: messages[response.status] ?? "Something went wrong. Please try again."};
    }
    catch(err){
        console.log(err);
        return {data: null, error: "The server could not be reached. Please try again."};
    }
}
