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

    ahllbilling(){
        const configObj = {
            url: "https://payments.play.medeintegra.dev",
            path: {
              exchangeToken: "ahll/token/exchange",
              ahllOrders: {
                 createOrder: "orders/ahll/orders",
                 getOrder: "orders/ahll/getOrder",
                 getOrderByorderId: "orders/ahll/getOrdersByOrderId",
                 getOrderByStatus : "orders/ahll/getOrdersByStatus",
                 getPDetailsByVisitId :'orders/ahll/getVisitsByVisitId'
              },              
            }
        }
      
        switch(process.env.NEXT_PUBLIC_MEDE_ENV){
            case 'play':
                configObj.url = "https://payments.play.medeintegra.dev"; break;
            case 'test':
                configObj.url = "https://payments.play.medeintegra.dev"; break;
            case 'demo':
                configObj.url = "https://payments.play.medeintegra.dev"; break;
            case 'prod':
                configObj.url = "https://payments.play.medeintegra.dev"; break;
        }
        return configObj;
    }
}

const configService = new CONFIG();
export default configService;

// https://payments.play.medeintegra.dev/orders/ahll/getVisitsByVisitId?visitId=11574e9b-839f-4f4c-a9d1-e94a5ddafba7