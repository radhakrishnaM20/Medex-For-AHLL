import axios from "axios";
import configService from "../config/content";
import { HTTP_METHODS } from "../constants";

class Content {
  itemMasterConfig = configService.itemmaster();
  itemServiceConfig = configService.itemservice();
  rateCardConfig = configService.ratecard();
  serviceTypeConfig = configService.serviceType();

  constructor() {}

  getExchangeToken(auth0IdToken: string) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.itemMasterConfig.url}/${this.itemMasterConfig.path.exchangeToken}`,
      data: {
        auth0IdToken,
      },
      headers: {
        Authorization: `None`,
      },
    });
  }

  getItemsData() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.itemMasterConfig.url}/${this.itemMasterConfig.path.ahllItems.getItem}`,
    });
  }

  createItemData(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.itemMasterConfig.url}/${this.itemMasterConfig.path.ahllItems.createItem}`,
      data,
    });
  }

  searchItemData(data: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.itemMasterConfig.url}/${this.itemMasterConfig.path.ahllItems.SearchItem}?serviceId=${data.serviceId}&LocationId=${data.locationId}&itemDetailsName=${data.searchText}`,
      //data
    });
  }

  getServiceType() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.itemMasterConfig.url}/${this.serviceTypeConfig.path.ahllItems.getServiceType}`,
    });
  }

  listAllItems(facilityId: string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.itemMasterConfig.url}/${this.itemMasterConfig.path.ahllItems.itemsByFacility}?LocationId=${facilityId}`,
    });
  }
  getDoctors() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.itemMasterConfig.url}/${this.serviceTypeConfig.path.ahllItems.getDoctors}`,
    });
  }

  getDiagnostics() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.itemMasterConfig.url}/${this.serviceTypeConfig.path.ahllItems.getDiagnostics}`,
    });
  }

  ///===============Item Service and Rate Card Service Calls START ==============///

  getRateCard() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.rateCardConfig.url}/${this.rateCardConfig.path.ahllItems.getRateCard}`,
    });
  }
  getSkuByFilter() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.rateCardConfig.url}/${this.rateCardConfig.path.ahllItems.getSku}`,
    });
  }
  createRateCard(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.rateCardConfig.url}/${this.rateCardConfig.path.ahllItems.createRateCard}`,
      data,
    });
  }
  getRateCardByFilter(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.rateCardConfig.url}/${this.rateCardConfig.path.ahllItems.getRateCardByFilter}`,
      data,
    });
  }
  updateRateCardByRateCardId(rateCardId: any, data: any) {
    return axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.rateCardConfig.url}/${this.rateCardConfig.path.ahllItems.updateRateCard}/${rateCardId}`,
      data,
    });
  }

  getRateCardList() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.rateCardConfig.url}/${this.rateCardConfig.path.ahllItems.getRateCardList}`,
    });
  }
  searchRateCardItemByText(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.rateCardConfig.url}/${this.rateCardConfig.path.ahllItems.searchRateCardItemByText}`,
      data,
    });
  }
  getItemService() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.itemServiceConfig.url}/${this.itemServiceConfig.path.ahllItems.getItemService}`,
    });
  }
  createItemService(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.itemServiceConfig.url}/${this.itemServiceConfig.path.ahllItems.createItemService}`,
      data,
    });
  }
  getItemServiceById(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.itemServiceConfig.url}/${this.itemServiceConfig.path.ahllItems.getItemServiceById}`,
      data,
    });
  }
  getRateCardServiceGroupFilter(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.rateCardConfig.url}/${this.rateCardConfig.path.ahllItems.getRateCardServiceGroupFilter}`,
      data,
    });
  }
  getSkuServiceGroup() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.rateCardConfig.url}/${this.rateCardConfig.path.ahllItems.getSkuServiceGroup}`,
    });
  }

  getSkuServiceSubGroup(data: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.rateCardConfig.url}/${this.rateCardConfig.path.ahllItems.getSkuServiceSubGroup}`,
      data,
    });
  }

  getServiceSubGroupByFilter(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.rateCardConfig.url}/${this.rateCardConfig.path.ahllItems.getServiceSubGroupByFilter}`,
      data,
    });
  }

  ///===============Item Service and Rate Card Service Calls END ==============///
}

const content = new Content();
export default content;
