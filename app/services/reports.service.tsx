import axios from "axios";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";

class REPORTS {

    reportsConfig
    constructor() {
        this.reportsConfig = configService.orders();
    }

    getAllCustomerReports() {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.reportsConfig.url}/${this.reportsConfig.path.reports.getAllReports}`
        });
    }
    getReportsFilter(params = {}) {
        console.log('paramsss', params)
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.reportsConfig.url}/${this.reportsConfig.path.reports.filterReports}`,
            params
        });
    }
    createReports(data:any){
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.reportsConfig.url}/${this.reportsConfig.path.reports.createReports}`,
            data
          });
    }

    getSampleReportsFilter(params = {}) {
        let query = `{
            ahll_reports_ahll_invoices {
              createdat
              createdby
              visitdisplayid
              updatedby
              updatedat
              totalamount
              templateinfo
              status
              payments
              ordertype
              orderid
              orderdisplayid
              orderclosedat
              orderbillid
              notes
              name
              medexuid
              lineitems
              invoiceid
              invoicedisplayid
              invoiceamount
              facilityname
              facilityid
            }
          }`
        return axios({
            method: HTTP_METHODS.GET,
            url: `http://localhost:8080/v1/graphql`,
            data: query
        });
    }

}
const ahllCustomerReports = new REPORTS();
export default ahllCustomerReports;
