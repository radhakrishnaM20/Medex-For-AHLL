import axios from "axios";

class MISReportsService {
    constructor( ){
    }

    async generateReport(payload: any) {
        try {
            let result: any = await axios.post(`http://localhost:3100/reports/tableData`, payload);
            return result.data;
        } catch (error: any) {
            console.log(error);
            throw new Error(error);
        }
    }

    async getTableColumns(payload: any) {
        try {
            let result: any = await axios.get(`http://localhost:3100/reports/tableColumns/${payload}`);
            return result.data;
        } catch (error: any) {
            console.log(error);
            throw new Error(error);
        }
    }

    async getDateFilters(payload: any) {
        try {
            let result:any = await axios.get(`http://localhost:3100/reports/dateFilters/${payload}`);
            return result.data;
        } catch (error: any) {
            console.log(error);
            throw new Error(error);
        }
    }
}

export default MISReportsService;