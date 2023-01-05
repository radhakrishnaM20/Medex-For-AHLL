//@ts-nocheck
export const corporateSchema = {
        orderId: "",
        clientId: "",
        status: "",
        customerInfo: {
            medexUID: "",
            appUserId: "",
            appUserDisplayId: "",
            fullName: "",
            dobInEpoch: "",
            gender: "",
            phone: "",
            address: ""
        },
        facilityInfo: {
            facilityId: "",
            facilityName: ""
        },
        employerInfo: {
            employeeId: "",
            employerId: "",
            employerName: "",
            documents: [],
            employerAddress: ""
        },
        referralInfo: {
            clientId: "",
            referralId: "",
            referralType: "",
            referralName: "",
            referralTypeId: "",
            contactInfo: {
                email: "",
                phoneNumber: "",
                address: ""
            }
        },
        agreementInfo: {
            agreementId: "",
            agreementName: ",",
            sponsorshipPercent: ""
        },
        lineItems: [
            {
                itemId: "",
                itemName: "",
                itemCode: "",
                itemDescription: "",
                quantity: 0,
                unitPrice: 0,
                price: 0,
                group: "",
                subGroup: "",
                taxGroupInfo: {
                    taxGroupId: "",
                    taxGroupName: ""
                },
                netValue: 0,
                totalAfterDiscount: 0,
                statusLog: [],
                remarks: "",
                status: "",
                isCancelled: false
            },
            {
                itemId: "",
                itemName: "",
                itemCode: 0,
                itemDescription: "",
                quantity: 0,
                unitPrice: 0,
                price: 0,
                group: "",
                subGroup: "",
                taxGroupInfo: {
                    taxGroupId: "",
                    taxGroupName: ""
                },
                netValue: 0,
                totalAfterDiscount: 0,
                statusLog: [],
                remarks: "",
                status: "",
                isCancelled: false
            }
        ],
        totalAmount: 0,
        employerToPay: 0,
        customerToPay: 0,
        amountPaid: 0,
        openInfo: {
            openedAt: 0,
            openedBy: "",
            description: ""
        },
        closedInfo: {
            closedAt: 0,
            closedBy: ""
        },
        metaInfo: {
            sub: "",
            azp: "",
            createdBy: Date,
            createdAt: Date,
            updatedBy: Date,
            updatedAt: Date,
            emailId: "",
            role: "",
            user_metadata: {
                fullName: "",
                mobileNumber: "",
                appId: ""
            },
            facility: {
                facilityId: "",
                facilityName: "",
                facilityType: ""
            }
        },
        sponsorInfo: {
            sponsorName: "",
            sponsorAmount: 0,
            emiDocuments: [],
            instructions: ""
        },
        orderType: "",
        supportedDocuments: [],
        orderDisplayId: 0,
        refundInfo: {
            refundMode: "",
            refundAmount: 0,
            refundedAmount: 0,
            bankDetails: {
                accountName: "",
                accountNo: "",
                ifsc: "",
                supportingDocuments: []
            },
            upiDetails: {
                upiId: ""
            }
        },
        changelog: [
            {
                status: "",
                updatedBy: "",
                emailId: "",
                updatedAt: 0
            }
        ],
        valueTransferInfo: {
            lineItems: [],
            rejectInfo: {
                rejectedAt: 0,
                rejectedBy: "",
                rejectedReason: "",
                description: ""
            }
        },
        totalAfterDiscount: 0,
        discountInfo: null,
        visitDisplayId: "",
        payments: [
            {
                gatewayReferenceNo: "",
                paymentMethod: "",
                paymentAmount: 0,
                paymentStatus: "",
                paymentGateway: "",
                paymentDate: 0
            }
        ]
    
};


