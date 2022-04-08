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

    itemmaster(){
        const configObj = {
            url: "https://content.play.medeintegra.dev",
            path: {
              exchangeToken: "ahll/token/exchange",
              ahllItems: {
                 createItem: "Item/ahll/createItem",
                 getItem: "Item/ahll/getItem",
                 SearchItem: "Item/ahll/itemSearch",
                 itemsByFacility: "ahll/itemsByFacility",
                 getRateCard:"/Item/ahll/getRateCard",
                 createRateCard:"/Item/ahll/createRateCard",
                 getRateCardById:"Item/ahll/getRateCardByRateCardId",
                 getItemService:"/Item/ahll/getItemService",
                 createItemService:"/Item/ahll/createItemService",
                 getItemServiceById:"/Item/ahll/getItemServiceByItemId",
              },              
            }
        }
        switch(process.env.NEXT_PUBLIC_MEDE_ENV){
            case 'play':
                configObj.url = "https://content.play.medeintegra.dev"; break;
            case 'test':
                configObj.url = "https://content.play.medeintegra.dev"; break;
            case 'demo':
                configObj.url = "https://content.play.medeintegra.dev"; break;
            case 'prod':
                configObj.url = "https://content.play.medeintegra.dev"; break;
        }
        return configObj;
    }

    serviceType(){
        const configObj = {
            url: "https://content.play.medeintegra.dev",
            path: {
              exchangeToken: "ahll/token/exchange",
              ahllItems: {
                 createServiceType: "content/servicetype",
                 getServiceType: "content/servicetype",
                 getDoctors: "content/doctors",
                 getDiagnostics: "content/diagnostics"
              },              
            }
        }
        switch(process.env.NEXT_PUBLIC_MEDE_ENV){
            case 'play':
                configObj.url = "https://content.play.medeintegra.dev"; break;
            case 'test':
                configObj.url = "https://content.play.medeintegra.dev"; break;
            case 'demo':
                configObj.url = "https://content.play.medeintegra.dev"; break;
            case 'prod':
                configObj.url = "https://content.play.medeintegra.dev"; break;
        }
        return configObj;
    }

}

const configService = new CONFIG();
export default configService;