import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class BLOB {
    blobConfig = configService.blob();
    constructor(){}

    uploadBlob(reqData: any){
        var data = new FormData();
        data=reqData.file;
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.blobConfig.url}/${this.blobConfig.path.uploadBlob}?id=${reqData.photoid}&thumbnailWidth=${reqData.thumbnailWidth}&thumbnailHeight=${reqData.thumbnailHeight}`,
            data : data     
        });
    } 

    sendWindowurl(url: string) {
        console.log(url,"Sending URL")
        return axios({
          method: HTTP_METHODS.POST,
          url: `${this.blobConfig.url}/${this.blobConfig.path.linkToPdf}`,
          data: { url },
          responseType: "blob",
        });
    }
}

const blobService = new BLOB();
export default blobService;