import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
import * as fs from 'fs';

class BLOB {
    blobConfig = configService.blob();
    constructor() { }

    uploadBlob(reqData: any) {
        var data = new FormData();
        data = reqData.file;
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.blobConfig.url}/${this.blobConfig.path.uploadBlob}?id=${reqData.photoid}&thumbnailWidth=${reqData.thumbnailWidth}&thumbnailHeight=${reqData.thumbnailHeight}`,
            data: data
        });
    }

    sendWindowurl(url: string) {
        // console.log(url, "Sending URL")
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.blobConfig.url}/${this.blobConfig.path.linkToPdf}`,
            data: { url },
            responseType: "blob",
        });
    }

    uploadDocStringToBlob(docString: string) {

        const formData = new FormData();
        const blob = new Blob([docString], { type: "text/html" })
        // console.log('blob',blob);
        formData.append('file', blob, `consentform${Date.now()}.pdf`);
        const url = `${this.blobConfig.url}/${this.blobConfig.path.uploadBlob}`;
        return axios.post(url, formData);
    }
    urlToBlobLink(url: string) {
        // console.log(url, "Sending URL")
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.blobConfig.url}/${this.blobConfig.path.urlToBlobLink}`,
            data: {url:url},
            //responseType: "blob",
        });
    }

    async deleteURL(payload: any) {
        try {
            const { container, blob } = payload;
            return await axios({
                method: HTTP_METHODS.DELETE,
                url: `${this.blobConfig.url}/${this.blobConfig.path.deleteBlob}?container=${container}&blob=${blob}`,
            }) 
        } catch (error: any) {
            console.error(error);
            return error;
        }
    }

    async getShortLivedUrl(blobName: string) {
        try {
            const result: any = await axios({
                method: HTTP_METHODS.GET,
                url: `${this.blobConfig.url}/${this.blobConfig.path.shortLived}/${blobName}`
            });
            return result.data;
        } catch (error: any) {
            console.error(error);
            return error;
        }
    }
}

const blobService = new BLOB();
export default blobService;