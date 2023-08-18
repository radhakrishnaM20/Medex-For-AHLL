import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class UsersService {
    iamConfig = configService.iam();
    ordersConfig = configService.orders();
    constructor() { }

    async addUser(data: any) {
        const res = await axios({
            method: HTTP_METHODS.POST,
            url: `${this.iamConfig.url}/${this.iamConfig.path.users.addUser}`,
            data,
        });
        return res?.data?.user;;
    }
    async getUsers(from: any,to:any) {
        const res = await axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.users.getUsers}?to=${to}&from=${from}`,
        });

        return res?.data?.users;
    }
    async getUsersForReport(appId:any,reportType:any,body:any) {
        console.log(appId,body,"getUsersForReport");
        const res = await axios({
            method: HTTP_METHODS.POST,
            url: `${this.iamConfig.url}/${this.iamConfig.path.users.getUsers}?appId=${appId}&reportType=${reportType}`,
            data:body
        });
        console.log("res1111111111",res)
        return res
    }


    async searchUserByPhoneNumber(phoneNumber: string) {
        const res = await axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.users.searchUserByPhoneNumber}?mobileNumber=${phoneNumber}`,
        });
        console.log(res?.data?.uhidList, "res?.data?.uhidList");
        return res?.data?.uhidList;
    }

    async searchUserByUhid(UHID: string) {
        const res = await axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.users.searchUserByPhoneNumber}?uhid=${UHID}`,
        });
        console.log(res?.data?.uhidList, "res?.data?.uhidList");
        return res?.data?.uhidList;
    }

    async getUserByUHID(prismUHID: string) {
        const res = await axios({
            method: HTTP_METHODS.GET,
            url: `${this.iamConfig.url}/${this.iamConfig.path.users.getUserByUhid}`,
            params: { prismUHID },
        });
        return res?.data?.user;
    }

    async pushPatientToPrism(body: any) {
        const res = await axios({
            method: HTTP_METHODS.POST,
            url: `${this.iamConfig.url}/${this.iamConfig.path.users.pushToPrism}`,
            data: body
        });
        return res?.data?.uhid;
    }

    async getMedexUser(medexUID: any) {
        const res = await axios({
            method: HTTP_METHODS.GET,
            //url: `${this.doctorConfig.url}/${this.doctorConfig.path.searchdoc.searchdocName}`,
            url: `${this.iamConfig.url}/${this.iamConfig.path.users.getUserByMedexUID}/${medexUID}`,
        });
        return res.data?.user;
    }

    getAppUserInfo(id: any) {
        return axios({
            method: HTTP_METHODS.GET,
            //url: `${this.doctorConfig.url}/${this.doctorConfig.path.searchdoc.searchdocName}`,
            url: `${this.iamConfig.url}/${this.iamConfig.path.users.getUserByAppUserId}/${id}`,
            // params : data
        });
    }
    async createUserByMedexUID(medexUID: string) {
        const res = await axios({
            method: HTTP_METHODS.POST,
            url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.createUserByMedexUID}/${medexUID}`,
        });
    }
}

const usersService = new UsersService();
export default usersService;