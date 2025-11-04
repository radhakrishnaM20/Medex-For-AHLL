// @ts-nocheck
export const RadiologyStatus = {
  PENDING: 'pending',
  PATIENT_ARRIVED: 'patient_arrived',
  REPORT_DRAFTED: 'report_drafted',
  ASSIGNED_TO_DOCTOR: 'assigned_to_doctor',
  REPORT_REVERTED_FOR_AMENDMENT: 'report_reverted_for_amendment',
  REPORT_REVERTED_FOR_ADDENDUM: 'report_reverted_for_addendum',
  REPORT_SIGNED_OFF: 'report_signed_off',
  REPORT_REJECTED: 'report_rejected',
};

export const reportNotes = 
  {
    noteId: "",
    notes: "",
    createdBy: "",
    createdAt: 0,
    updatedBy: "",
    updatedAt: 0,
  };


export const TemplateInfo = {
  templateId: '',
  templateName: '',
  templateContent: '',
};

export const ConductedInfo = {
  conductedById: '',
  conductedByName: '',
  conductedAt: undefined,
  signUrl: ''
};

export const TemplateEditLog = {
  editedById: '',
  editedByName: '',
  editedAt: 0,
  editedTemplateInfo: TemplateInfo,
};

export const StatusLog = {
  status: '',
  updatedAt: 0,
  updatedBy: '',
  revertInfo: {
    revertedBy: '',
    revertedAt: 0,
    revertRemarks: '',
    revertedTemplateInfo: TemplateInfo,
    revertType: '',
  },
};

export const RevertType = {
  AMENDMENT: 'amendment',
  ADDENDUM: 'addendum',
};

export const ScmItem = {
  scmItemId: '',
  scmItemName: '',
  quantity: 0,
};

export const ReportDocument = {
  documentName: '',
  documentUrl: '',
  documentType: '',
};

export const ReportImage = {
  ImageName: '',
  ImageUrl: '',
  ImageType: '',
};

export const Group = {
  groupId: '',
  groupName: '',
  sacNumber: '',
};

export const SubGroup = {
  subGroupId: '',
  subGroupName: '',
};

export const RadiologyReportSchema = {
  reportId: '',
  status: '',
  clientId: '',
  facilityInfo: {},
  fulfillmentId: '',
  fulfillmentDisplayId: 0,
  orderInfo: {},
  customerInfo: {},
  testId: '',
  testName: '',
  testCode: '',
  testType: '',
  testDescription: '',
  group: Group,
  subGroup: SubGroup,
  serviceType: '',
  departmentInfo: {
    departmentId: '',
    departmentName: '',
  },
  statusLog: [],//StatusLog
  reportNotes: [],
  technicianNotes: '',
  conductingDoctorInfo: ConductedInfo,
  suggestedScmItems: [],
  requiredFilms: 0,
  scmItemsUsed: [],
  reportDocuments: ReportDocument,
  reportImages: ReportImage,
  metaInfo: {},
  isProHealth:Boolean,
  isPacsRequired:Boolean,
  Req_Proc_Priority:''
};

