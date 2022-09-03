import moment from "moment";

export const safeArrayValue = (value: any) => value?.length && !!value;

export const dobInEpochToAge = (epoch: number) => {
    const today = moment();
    return today.diff(moment(epoch * 1000), "year");
}
