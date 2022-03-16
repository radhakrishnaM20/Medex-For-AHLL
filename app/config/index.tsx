class CONFIG {

    constructor(){}

    getAudience(){
        switch(process.env.NEXT_PUBLIC_MEDE_ENV){
            case 'play':
                return "https://play.medeintegra.dev"
            case 'test':
                return "https://test.medeintegra.dev"
            case 'demo':
                return "https://demo.medeintegra.dev"
            case 'prod':
                return "https://medeintegra.dev"
        }
    }

    iam(){
        const configObj = {
            url: "http://localhost:2020",
            path: {
              exchangeToken: "ahll/token/exchange",
              users: {
                 addUser: "users/add",
                 updateUser: "users/update",
                 searchUserByPhoneNumber: "users/search"
              },
              facilities: {
                  getFacilities: "facilities"
              }
            }
        }
        switch(process.env.NEXT_PUBLIC_MEDE_ENV){
            case 'play':
                configObj.url = "https://iam.play.medeintegra.dev"; break;
            case 'test':
                configObj.url = "https://iam.test.medeintegra.dev"; break;
            case 'demo':
                configObj.url = "https://iam.demo.medeintegra.dev"; break;
            case 'prod':
                configObj.url = "https://iam.medeintegra.dev"; break;
        }
        return configObj;
    }
}

const configService = new CONFIG();
export default configService;