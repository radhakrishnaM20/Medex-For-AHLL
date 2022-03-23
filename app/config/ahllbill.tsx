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
                 getOrderByStatus : "orders/ahll/getOrdersByStatus"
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
        itemFilterSearch(){
            const configObj ={
                url:"https://8d9f-183-82-1-143.ngrok.io/Item",
                path:{
                    exchangeToken: "ahll/token/exchange",
                    itemFilter:{
                        getItemByFilter :"/ahll/itemSearch"
                    }
                }
            }
            return configObj;
        }
      
}
// =${filterData}&LocationId=12&itemDetailsName=${e.target.value}
// `https://8d9f-183-82-1-143.ngrok.io/Item/ahll/itemSearch?serviceId=${filterData}&LocationId=12&itemDetailsName=${e.target.value}`
const configService = new CONFIG();
export default configService;