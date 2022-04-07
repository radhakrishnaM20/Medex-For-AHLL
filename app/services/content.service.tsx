import axios from "axios";
import configService from "../config/content";
import { HTTP_METHODS } from "../constants";

class Conetnt {
    itemMasterConfig = configService.itemmaster();
    serviceTypeConfig = configService.serviceType();

    constructor(){}

    getExchangeToken(auth0IdToken: string){
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.itemMasterConfig.url}/${this.itemMasterConfig.path.exchangeToken}`,
            data: {
                auth0IdToken
            },
            headers: {
                'Authorization': `None`, 
            }
        });
    }   

    getItemsData(){
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.itemMasterConfig.url}/${this.itemMasterConfig.path.ahllItems.getItem}`            
        });
    }

    createItemData(data: any){
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.itemMasterConfig.url}/${this.itemMasterConfig.path.ahllItems.createItem}`,
            data
        });
    }

    searchItemData(data: any){
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.itemMasterConfig.url}/${this.itemMasterConfig.path.ahllItems.SearchItem}?serviceId=${data.serviceId}&LocationId=${data.locationId}&itemDetailsName=${data.searchText}`
            //data
        });
    }

    getServiceType(){
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.itemMasterConfig.url}/${this.serviceTypeConfig.path.ahllItems.getServiceType}`            
        });
    }

    listAllItems(facilityId: string) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.itemMasterConfig.url}/${this.itemMasterConfig.path.ahllItems.itemsByFacility}?LocationId=${facilityId}`            
        });
    }
    getDoctors(){
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.itemMasterConfig.url}/${this.serviceTypeConfig.path.ahllItems.getDoctors}`            
        });
    }

    getDiagnostics(){
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.itemMasterConfig.url}/${this.serviceTypeConfig.path.ahllItems.getDiagnostics}`            
        });
    }

    
}


const conetnt = new Conetnt();
export default conetnt;