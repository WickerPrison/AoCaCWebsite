import auth from '../../utils/auth';
import getUrl from '../../utils/getUrl';

// Returns the server's answer as data, or a message to show as error
export default async function characterRequest(method, id = "", body){
    try{
        const response = await fetch(getUrl() + '/api/characters/' + id, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': "token " + auth.getToken()
            },
            body: JSON.stringify(body)
        });

        if(response.ok) return {data: await response.json(), error: ""};
        if(response.status == 400) return {data: null, error: "Not saved. Check the name and XP."};
        if(response.status == 401) return {data: null, error: "Your login has expired. Please log in again."};
        if(response.status == 404) return {data: null, error: "That character could not be found."};
        return {data: null, error: "Something went wrong. Please try again."};
    }
    catch(err){
        console.log(err);
        return {data: null, error: "The server could not be reached. Please try again."};
    }
}
