export interface OpthalConsultation {
  fromDate: string | null;
  toDate: string | null;
  status: string;
  search: string;
  limit: number;
  skip: number;
  facilityId: string;
  pageNo: number;
  pageSize: number;
}

export const initialOpthalConsultationState: OpthalConsultation = {
  fromDate: null,
  toDate: null,
  status: "",
  search: "",
  limit: 10,
  skip: 0,
  facilityId: "",
  pageNo: 1,
  pageSize: 10,
};

export class OpthalogyStatus {
  static PENDING = 'pending';
  static IN_PROGRESS = 'in_progress';
  static REPORT_SIGNED_OFF = 'report_signed_off';
  static CANCELLED = 'cancelled';

}