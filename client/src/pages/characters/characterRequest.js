import apiRequest from '../../utils/apiRequest';

const messages = {
    403: "One of the attacks is now private. Remove it from the character.",
    404: "That character could not be found."
};

export default function characterRequest(method, id = "", body){
    return apiRequest(method, '/api/characters/' + id, body, messages);
}
