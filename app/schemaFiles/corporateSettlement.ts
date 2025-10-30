export type corporateDeposit = {
    corporateDepositId: string;
    clientId: string;
    employerInfo: {
        employerId: string;
        employerName: string;
        employerSpoc: string;
    }
    transactionType: string;
    transactionAmount: number;
    createdAt: number;
    beforeBalance: number;
    totalBalance: number;
    holdFunds: number;
    metaInfo: any;
};

export type corporateDepositHistory = {
    corporateDepositHistoryId: string;
    corporateDepositId: string;
    clientId: string;
    employerInfo: {
        employerId: string;
        employerName: string;
        employerSpoc: string;
    }
    transactionType: string;
    transactionAmount: number;
    createdAt: number;
    corporateDepsoitBalanceBefore: number;
    paymentInfo: any;
    transactionTypeRefId: string;
    transactionTypeReceiptNo: string;
    refundReason: string;
    metaInfo: any;
    refundedInfo: any
}
