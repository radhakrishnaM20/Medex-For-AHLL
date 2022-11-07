
class CONFIG {

    constructor() { }

    // ahllCashAcknowledgment() {
    //     const configObj: any = {
    //         path: {
    //             exchangeToken: "ahll/token/exchange",
    //             ahllCash: {
    //                 createCashAcknowledgements: 'cashacknowledgement/createAcknowledgements',
    //                 getCashAcknowledgements: 'cashacknowledgement/getAcknowledgements',
    //                 getAcknowledgementsBydayTocurrent: 'cashacknowledgement/getAcknowledgementsBydayTocurrent'
    //             }
    //         }
    //     }
    //     switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
    //         case "local":
    //             configObj.url = "http://localhost:3002";

    //             break;
    //         case "play":
    //             // configObj.url = "http://localhost:3002";
    //             configObj.url = "https://orders.play.medeintegra.dev";
    //             break;
    //         case "test":
    //             configObj.url = "https://orders.play.medeintegra.dev";
    //             break;
    //         case "demo":
    //             configObj.url = "https://orders.play.medeintegra.dev";
    //             break;
    //         case "prod":
    //             configObj.url = "https://orders.play.medeintegra.dev";
    //             break;
    //     }
    //     return configObj;
    // }
}
const acknowledgementService = new CONFIG();
export default acknowledgementService;
