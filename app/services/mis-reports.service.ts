import axios from "axios";

class MISReportsService {
    constructor( ){
    }

    async generateReport(payload: any) {
        try {
            let result: any = await axios.post(`${process.env.NEXT_PUBLIC_REPORTS_API}/reports/tableData`, payload);
            return result.data;
        } catch (error: any) {
            console.error(error);
            throw new Error(error);
        }
    }

    async getTableColumns(payload: any) {
        try {
            let result: any = await axios.get(`${process.env.NEXT_PUBLIC_REPORTS_API}/reports/tableColumns/${payload}`);
            return result.data;
        } catch (error: any) {
            console.error(error);
            throw new Error(error);
        }
    }

    async getDateFilters(payload: any) {
        try {
            let result:any = await axios.get(`${process.env.NEXT_PUBLIC_REPORTS_API}/reports/dateFilters/${payload}`);
            return result.data;
        } catch (error: any) {
            console.error(error);
            throw new Error(error);
        }
    }

    async getDoctorWiseReports(data: any) {
        try {
            let result: any = await axios.post(`${process.env.NEXT_PUBLIC_REPORTS_API}/reports/doctorWiseReport`,data);
            return result.data;
        } catch (error: any) {
            console.error(error);
            throw new Error(error);
        }
    }

    async getServiceWiseReports(data: any) {
        try {
            let result: any = await axios.post(`${process.env.NEXT_PUBLIC_REPORTS_API}/reports/serviceWiseReport`,data);
            return result.data;
        } catch (error: any) {
            console.error(error);
            throw new Error(error);
        }
    }
}

export default MISReportsService;