import axios from "axios";
import configService from "../config";
import { HTTP_METHODS } from "../constants";
class BLOB {
    blobConfig = configService.blob();
    constructor(){}

    getExchangeToken(auth0IdToken: string){
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.blobConfig.url}/${this.blobConfig.path.exchangeToken}`,
            data: {
                auth0IdToken
            },
            headers: {
                'Authorization': `None`, 
            }
        });
    }

    uploadBlob(reqData: any){
        var data = new FormData();
        data=reqData.file;
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.blobConfig.url}/${this.blobConfig.path.upload.uploadBlob}?id=${reqData.photoid}&thumbnailWidth=${reqData.thumbnailWidth}&thumbnailHeight=${reqData.thumbnailHeight}`,
            data : data     
        }
      
        );
        console.log(reqData);
    }

   
    
}


const blobService = new BLOB();
export default blobService;