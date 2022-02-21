import axios from "axios";

class IAM {
    constructor(){}

    getExchangeToken(auth0IdToken: string){
        return axios({
            method: 'post',
            url: `${process.env.NEXT_PUBLIC_IAM_EXCHANGE_URL}`,
            data: {
                auth0IdToken
            },
            headers: {
                'Authorization': `None`, 
            }
        });
    }
    
}


const iamService = new IAM();
export default iamService;