import axios from "axios";
import configService from "../../config";
import { HTTP_METHODS } from "../../constants";


class ABHA_MILESTONE1_SERVICE {
    abhaConfig = configService.Abha_Milestone1();
    constructor() { }

    requestAbhaAadharOTP(aadhaarNumber?: string) {
        // console.log(url, "Sending URL")
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.abhaConfig.url}/${this.abhaConfig.path.requestLoginAadharOTP}`,
            data: { aadhaarNumber: aadhaarNumber },
        });
    }
    verifyAbhaAadharOTP(referenceId: string, otp: string) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.abhaConfig.url}/${this.abhaConfig.path.verifyLoginAadharOTP}`,
            data: { txnId: referenceId, otp },
        });
    }
    aadharEnrollmentOTP(aadharNumber: string) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.abhaConfig.url}/${this.abhaConfig.path.aadharEnrollmentRequestOTP}`,
            data: { loginId: aadharNumber },
        });
    }
    verifyAadharEnrollmentOTP(referenceId: string, otp: string, mobileNumer?: string) {
        let objParams: any = {
            txnId: referenceId, otp: otp
        }
        if (mobileNumer) {
            objParams["mobile"] = mobileNumer
        }
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.abhaConfig.url}/${this.abhaConfig.path.verifyAadharEnrollment}`,
            data: objParams,
        });
    }
    requestAbhaMobileOTP(mobileNumber: string) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.abhaConfig.url}/${this.abhaConfig.path.requestLoginMobileOTP}`,
            data: { mobile: mobileNumber },
        });
    }
    verifyAbhaMobileOTP(referenceId: string, otp: string) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.abhaConfig.url}/${this.abhaConfig.path.verifyLoginMobileOTP}`,
            data: { txnId: referenceId, otp },
        });
    }

    mobileEnrollRequestOTP(txnId: string, mobileNumber: string) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.abhaConfig.url}/${this.abhaConfig.path.mobileEnrollRequestOTP}`,
            data: { txnId: txnId, mobile: mobileNumber },
        });
    }

    verifyMobileEnrollmentOTP(referenceId: string, otp: string) {
        let objParams: any = {
            txnId: referenceId, otp: otp
        }
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.abhaConfig.url}/${this.abhaConfig.path.verifyMobileEnrollment}`,
            data: objParams,
        });
    }

    getAbhaAddressSuggestions(transactionId: string) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.abhaConfig.url}/${this.abhaConfig.path.adressSugestions}`,
            headers: {
                Transaction_Id: transactionId
            }
            // data: { Transaction_Id: transactionId },
        })

    }
    createAbhaAddress(transactionId: string, address: string) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.abhaConfig.url}/${this.abhaConfig.path.createAbhaAddress}`,
            data: { txnId: transactionId, abhaAddress: address, preferred: 1 },
        })
    }

    loginWithAbhaNumberOTP(abhaNumber: string) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.abhaConfig.url}/${this.abhaConfig.path.requestLoginAbhaNumberOTP}`,
            data: { abhaNumber: abhaNumber },
        })
    }
    verifyLoginWithAbhaNumberOTP(txnId: string, otp: string) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.abhaConfig.url}/${this.abhaConfig.path.verifyAbhaNumberOTP}`,
            data: { txnId: txnId, otp: otp },
        })
    }
    downloadAbhaCard(xToken: string) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.abhaConfig.url}/${this.abhaConfig.path.downloadAbhaCard}`,
            headers: {
                "X-Token": xToken
            }
        });
    }

    searchAbhaNumberByMobile(mobileNumber: string) {
        return axios({
            method: HTTP_METHODS.POST,
            url: `${this.abhaConfig.url}/${this.abhaConfig.path.verifyAbhaNumberOTP}`,
            data: { mobile: mobileNumber }
        });
    }
    getAbhaUserProfile(xToken: string) {
        return axios({
            method: HTTP_METHODS.GET,
            url: `${this.abhaConfig.url}/${this.abhaConfig.path.getUserAbhaProfile}`,
            headers: {
                "X-Token": xToken
            }
        });
    }

}

const abhaMileStoneService = new ABHA_MILESTONE1_SERVICE();
export default abhaMileStoneService;