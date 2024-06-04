import router, { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import { saveAs } from "file-saver";
import ordersService from "../../services/orders.service";
import { dateNew, dateNewr, dateNewc } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import Barcode from "react-barcode";
import blobService from "../../services/blob.service";
import {
    MedexOrderType,
    MedexOrderStatus,
    LineItemStatus,
} from "../../models/MedexOrder";
import moment from "moment";
import creditNoteService from "../../services/creditNote.service";
import jwtDecode from "jwt-decode";
import radiologyService from "../../services/radiology.service";


const Invoicepdf = ({ download, setDownload, open, setOpen, ApiData }: any) => {
    const [loading, setLoading] = useState(false);
    const { reportId, paymentId, authToken, facilityId, invoiceDownload }: any =
        useRouter().query;
    const loggedInUser: any = useAppSelector(
        (state: any) => state.loggedInUserInfo
    );
    const [headerPref, setHeadePref] = useState<any>();
    const [footerContentPref, setFooterContentPref] = useState<any>();
    const exchangeToken = localStorage.getItem("exchangeToken");
    const [invoiceData, setInvoiceData] = useState<any>();

    const InvoicePdfData = async () => {
        const data = await radiologyService.radiologyTestByReportId(reportId)
            .then((response: any) => {
                setInvoiceData({ ...response?.data?.invoice });
                let date = response?.data?.invoice?.createdAt;

                var dateString = moment.unix(date).format("MM/DD/YYYY hh:mm:ss A");
                let unixdata = new Date(dateString).setMinutes(
                    new Date(dateString).getMinutes() + 330
                );

                setInvoiceData((invoiceData: any) => ({
                    ...invoiceData,
                    createdAt: new Date(dateString).setMinutes(
                        new Date(dateString).getMinutes() + 330
                    ),
                }));
            })
            .catch((err) => {
                console.log(err);
            });
    };


    const HeaderFun = async () => {
        const getScopes = await iamService.getPreferenceByPreferenceType(
            PREFERENCE_TYPES.PRINT_LOGOS,
            authToken
        );
        setHeadePref(getScopes?.preferenceInfo?.headerLogo);
    };

    const FooterFun = async () => {
        const getScopes = await iamService.getPreferenceByPreferenceType(
            PREFERENCE_TYPES.PRINT_LOGOS,
            authToken
        );
        setFooterContentPref(getScopes?.preferenceInfo?.footerLogo);
    };

    const PrintFun = () => {
        if (router?.query?.authToken) {
            window.print();
        }
    };
    useEffect(() => {
        const fetchData = async () => {
            await Promise.all([
                InvoicePdfData(),
                HeaderFun(),
                FooterFun(),
            ]);

            setTimeout(PrintFun, 3500);
        };

        fetchData();
    }, []);

    return (
        <>
        </>
    )
}