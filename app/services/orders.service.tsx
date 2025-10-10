import axios from "axios";
import { template } from "handlebars/runtime";
import configService from "../config/index";
import { HTTP_METHODS } from "../constants";
import { toConstantCase } from "../utilities/commons";
import moment from "moment";
class OrdersService {
  ordersConfig = configService.orders();
  checkOutConfig = configService.checkoutApi();
  constructor() { }

  createOrdersData(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.createOrder}`,
      data,
    });
  }

  async updatePaymentMode(orderId: string, data: any) {
    return axios({
      method: HTTP_METHODS.PUT,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.updatePaymentMode}/${orderId}`,
      data
    });
  }

  uploadGenericDocument(data: any, orderId: any) {
    return axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.gerenicDocumentUploaded}/${orderId}`,
      data,
    });
  }

  updateOrderForPostBillReject(data: any) {
    return axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.updateOrderForPostBillReject}`,
      data,
    });
  }

  updateOrdersData(data: any, orderID: string) {
    return axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.updateOrder}/${orderID}`,
      data,
    });
  }

  getOrderByOrderId(orderID: any, facilityId: string, authToken?: string) {
    let headers: any = {
      "Content-Type": "application/json",
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getOrderByorderId}/${orderID}?facilityId=${facilityId}`,
      headers
    });
  }

  getOrderByOrderBillId(orderBillID: any, authToken?: string) {
    let headers: any = {
      "Content-Type": "application/json",
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getOrderByOrderBillId}/${orderBillID}`,
      headers
    });
  }



  regenerateInvoiceByOrderId(orderId: any, authToken?: string) {
    let headers: any = {
      "Content-Type": "application/json",
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.regenerateInvoiceByOrderId}/${orderId}`,
      headers
    });
  }


  getInvoiceByOrderIdwithToken(
    orderID: any,
    authToken?: string
  ) {
    let headers: any = {
      "Content-Type": "application/json",
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getInvoiceByinvoiceId}?orderId=${orderID}`,
      headers,
    });
  }

  getOrderByStatus(orderStatus: string, facilityId: string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getOrderByStatus}/${orderStatus}?facilityId=${facilityId}`,
    });
  }

  getOrderByDiscountStatus() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getOrderByDiscountStatus}`,
    });
  }

  getOrderByPostBillDiscountStatus() {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getOrderByPostBillDiscountStatus}`,
    });
  }

  getOrderList(facilityId: string, startDate: number, endDate: number) {
    return axios({
      method: HTTP_METHODS.GET,
      //ttps://orders.play.medeintegra.dev/orders/list?facilityId=medex_facility|b1963db5-d48a-4206-9b0c-3b584198edc2&startEpoch=1655424000&endEpoch=1655510400
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getOrder}?facilityId=${facilityId}&startEpoch=${startDate}&endEpoch=${endDate}`,
    });
  }
  getOrderListForFDE(facilityId: string, startDate: number, endDate: number, userBy?: any) {
    return axios({
      method: HTTP_METHODS.GET,
      //ttps://orders.play.medeintegra.dev/orders/list?facilityId=medex_facility|b1963db5-d48a-4206-9b0c-3b584198edc2&startEpoch=1655424000&endEpoch=1655510400
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getOrder}?facilityId=${facilityId}&startEpoch=${startDate}&endEpoch=${endDate}&userBy=${userBy}`,
    });
  }

  getPDetailsByVisit(visitId: any, facilityID: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getPDetailsByVisitId}?visitId=${visitId}&facilityId=${facilityID}`,
    });
  }

  ordersWebhookURL() {
    return `${this.ordersConfig.url}/${this.ordersConfig.path.orders.ordersWebhook}`;
  }

  updateTransactionInfoBycheckoutId(data: any, token: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.updateTransactionInfoBycheckoutId}`,
      headers: {
        Authorization: `Bearer ${token}`,
      },
      data,
    });
  }

  updateCheckoutIdByOrderId(orderId: any, checkoutId: any) {
    return axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.updateCheckoutIdByOrderId}/${orderId}?checkoutId=${checkoutId}`
    })
  }

  emiApprovalByOrderId(orderId: any, data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.emiApprovalByOrderId}?orderId=${orderId}`,
      data
    })
  }

  createLineItemsForCancellation(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.createLineItemsForCancellation}`,
      data,
    })
  }

  // updateCancelledLineItems(data: any) {
  //   return axios({
  //     method: HTTP_METHODS.PATCH,
  //     url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.updateCancelledLineItems}`,
  //     data,
  //   })
  // }

  getCancelledLineItem(orderId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getCancelledLineItem}/${orderId}`,

    })
  }

  // deleteLineItem(data: any) {
  //   return axios({
  //     method: HTTP_METHODS.DELETE,
  //     url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.deleteLineItem}`,
  //     data,
  //   })
  // }

  getOrdersByDateAndFacility(facilityId: any, toDate: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getOrdersByDateAndFacility}?facilityId=${facilityId}&&startEpoch=${toDate}`
    })
  }



  getOrdersForBillReport(facilityId: any, resourceId: any, from: any, to: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getOrdersForBillReport}?facilityId=${facilityId}&&resourceId=${resourceId}&&from=${from}&&to=${to}`
    })
  }

  updateConsultionInfo(orderId: string, lineItemId: string, itemId: string, data: any) {
    return axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.updateConsultion}/${orderId}/${lineItemId}/${itemId}`,
      data,
    })
  }

  updateCareProvider(orderId: string, lineItemId: string, itemId: string, fulfillmentId: string, careProviderInfo: any, configuration: any, isTransferred: boolean) {
    const data = { fulfillmentId, careProviderInfo, configuration, isTransferred };
    return axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.updateCareProvider}/${orderId}/${lineItemId}/${itemId}/care-provider/update`,
      data,
    })
  }

  Getordersbyid(orderData: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getordersbypatient}?patientId=${orderData.patientId}&facilityId=${orderData.facilityId}`,
      //data : reqData     
    });
  }

  PatientNewVisit(reqData: any) {
    //console.log("Visit Generation : "+`${this.dcappConfig.url}/${this.dcappConfig.path.oporders.patientnewvisit}`);
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.patientnewvisit}`,
      data: reqData
    }
    );
  }

  updateInvoiceByOrderId(orderId: any) {
    return axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.updateInvoice}?orderId=${orderId}`,
    });
  }

  getVisitType(patientId: any, clientId: any, doctorId: any, reviewDays: any, reviewsAllowed: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getVisitType}?patientId=${patientId}&clientId=${clientId}&doctorId=${doctorId}&reviewDays=${reviewDays}&reviewsAllowed=${reviewsAllowed}`,
    });
  }

  valueTransfer(orderId: any, emailId: any, approvalStatus: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.createOrderForValueTransfer}/${orderId}/${emailId}/${approvalStatus}`
    });
  }

  createApprovallog(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.approvalHierarchy.create}`,
      data
    });
  }
  getApprovalLog(sourceId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.approvalHierarchy.approvalLog}?sourceId=${sourceId}`,
    });
  }

  async pendingApprovalsList(queryParams: any, CUSTOM_APPROVAL?: string) {
    try {
      const { email, approvalType, from, to, limit, skip, status, search } = queryParams;
      // Create a new URLSearchParams object
      const params: any = new URLSearchParams();
      // Append parameters only if they exist
      if (email) params.append('email', email);
      if (search) params.append('search', search);
      if (approvalType) params.append('approvalType', approvalType);
      if (status) params.append('status', status);
      if (limit) params.append("limit", limit);
      if (skip) params.append("skip", skip);
      if (from) params.append("from", moment(from).unix());
      if (to) params.append("to", moment(to).unix());
      // Build the request URL with query parameters
      const queryString = params.toString() ? `?${params.toString()}` : "";
      const result = await axios({
        method: HTTP_METHODS.GET,
        url: `${this.ordersConfig.url}/${this.ordersConfig.path.approvalHierarchy.pendingApprovalsList}${queryString}`,
      });
      return result.data;
    } catch (error: any) {
      console.error(error);
    }
  }

  resetApprovals(orderId: any, loggedInUserMailId: any, orderStatus: any) {
    return axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.approvalHierarchy.reset}/${orderId}/${loggedInUserMailId}/${orderStatus}`
    })
  }
  resetDepositApprovals(depositId: any, loggedInUserMailId: any, orderStatus: any) {
    return axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.approvalHierarchy.resetDeposit}/${depositId}/${loggedInUserMailId}/${orderStatus}`
    })
  }

  async getCommanApprovalsList(queryParams: any) {
    try {
      const { email, approvalType, from, to, limit, skip, status, search } = queryParams;
      // Create a new URLSearchParams object
      const params: any = new URLSearchParams();
      // Append parameters only if they exist
      if (email) params.append('email', email);
      if (search) params.append('search', search);
      if (approvalType) params.append('approvalType', approvalType);
      if (status) params.append('status', status);
      if (limit) params.append("limit", limit);
      if (skip) params.append("skip", skip);
      if (from) params.append("from", moment(from).unix());
      if (to) params.append("to", moment(to).unix());
      // Build the request URL with query parameters
      const queryString = params.toString() ? `?${params.toString()}` : "";
      const result = await axios({
        method: HTTP_METHODS.GET,
        url: `${this.ordersConfig.url}/${this.ordersConfig.path.approvalHierarchy.pendingApprovalsList}${queryString}`,
      });
      return result.data;
    } catch (error: any) {
      console.error(error);
    }
  }


  approvalEmailTriggering(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.emails.triggerApprovalEmail}`,
      data
    });
  }

  updateApproval(approvalHierarchyId: any, emailId: any, status: any, rejectionReason?: any) {
    if (rejectionReason) {
      return axios({
        method: HTTP_METHODS.PATCH,
        url: `${this.ordersConfig.url}/${this.ordersConfig.path.approvalHierarchy.updateApprovals}?approvalHierarchyId=${approvalHierarchyId}&email=${emailId}&status=${status}&rejectionReason=${rejectionReason}`
      })
    }
    else {
      return axios({
        method: HTTP_METHODS.PATCH,
        url: `${this.ordersConfig.url}/${this.ordersConfig.path.approvalHierarchy.updateApprovals}?approvalHierarchyId=${approvalHierarchyId}&email=${emailId}&status=${status}&rejectionReason=${rejectionReason}`
      })
    }

  }

  isApproverAllowedToApprove(emailId: any, countAllowed: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.approvalHierarchy.isApproverAllowedToApprove}?&emailId=${emailId}&countAllowed=${countAllowed}`
    })
  }

  cashRestrictByPatientId(patientId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.cashRestrictByPatientId}/${patientId}`,
    });
  }

  async createTemplate(data: any) {
    return await axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.specialityTemplates.createTemplate}`,
      data
    });
  }

  async getTemplatesList(payload: any) {
    try {
      const { limit, skip, from, to, departmentId, templateIds, search } = payload;
      // Create a new URLSearchParams object
      const params: any = new URLSearchParams();
      // Append parameters only if they exist
      if (limit) params.append("limit", limit);
      if (skip) params.append("skip", skip);
      if (from) params.append("from", from);
      if (to) params.append("to", to);
      if (search) params.append("search", search);
      if (departmentId) params.append("departmentId", departmentId);
      if (templateIds) params.append("templateIds", templateIds);
      // Build the request URL with query parameters
      const queryString = params.toString() ? `?${params.toString()}` : "";
      const result: any = await axios({
        method: HTTP_METHODS.GET,
        url: `${this.ordersConfig.url}/${this.ordersConfig.path.specialityTemplates.getTemplatesList}${queryString}`,
      });
      return result.data;
    } catch (error: any) {
      console.error(error);
    }
  }

  getTemplateFromTemplateId(templateIds: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.specialityTemplates.getTemplatesList}`,
      data: {
        templateIds
      }
    })
  }
  getTemplateForTestMap(testId: string, departmentId: string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.specialityTemplates.getTemplateForTestMap}?departmentId=${departmentId}&testId=${testId}`,

    })
  }
  async getTemplateByDeptId(deptId: any) {
    const result: any = await axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.specialityTemplates.getTemplateByDept}?departmentId=${deptId}`
    });
    return result;
  }
  assignTemplatesToTest(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.specialityTemplates.assignTemplatesToTest}`,
      data
    });
  }

  getTemplatesByTest(data: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.specialityTemplates.getTemplateAssignedToTest}`,
      params: data
    })
  }
  getTemplatesByTemplateId(templateId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.specialityTemplates.getTemplateByTemplateId}?templateId=${templateId}`
    })
  }

  async getAllTestsTemplates(payload: any) {
    try {
      const { limit, skip, from, to, departmentId, search } = payload;
      // Create a new URLSearchParams object
      const params: any = new URLSearchParams();
      // Append parameters only if they exist
      if (limit) params.append("limit", limit);
      if (skip) params.append("skip", skip);
      if (from) params.append("from", from);
      if (to) params.append("to", to);
      if (departmentId) params.append("departmentId", departmentId);
      if (search) params.append("search", search);
      // Build the request URL with query parameters
      const queryString = params.toString() ? `?${params.toString()}` : "";
      const result: any = await axios({
        method: HTTP_METHODS.GET,
        url: `${this.ordersConfig.url}/${this.ordersConfig.path.specialityTemplates.getAllTestsTemplates}${queryString}`,
      });
      return result.data;
    } catch (error: any) {
      console.error(error);
    }
  }

  deleteTemplate(testId: any, templateId: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.specialityTemplates.deleteTemplate}?testId=${testId}&templateId=${templateId}`
    })
  }

  getPaymentsByCheckoutId(data: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.checkOutConfig.url}/${this.checkOutConfig.path.payments.checkoutByCheckoutId}?checkoutId=${data}`,
    })
  }
  getOrdersWebhookForMissedTransactions(checkoutId: any, facilityId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.ordersWebhook}/${checkoutId}/${facilityId}`,
    })

  }

  async getReportList(appId: any, reportType: any, body: any) {
    return await axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getReportFields}?appId=${appId}&reportType=${toConstantCase(reportType)}`,
      data: body
    });
  }

  async getReportFieldsForServiceBook(appId: any, reportType: any, body: any) {
    return await axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getReportFieldsForServiceBook}?appId=${appId}&reportType=${reportType}`,
      data: body
    });
  }

  async getUHIDfromSequenceNumber(facilityId: any, sequenceNumberType: any, uhid: string, fullName: string, authToken?: String) {
    let Schema = {
      facilityId: facilityId,
      sequenceNumberType: sequenceNumberType,
      uhid: uhid,
      patientName: fullName
    }
    return await axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getSequenceNumberForSampleType}`,
      data: Schema
    })
  }

  async updateOrderInvoiceUrl(orderId: string, invoiceUrl: any) {
    return await axios({
      method: HTTP_METHODS.PUT,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.updateOrderInvoiceUrl}/${orderId}`,
      data: { invoiceUrl }
    });
  }
  async deleteTemplateAfterMapping(departmentId: any, testId: any) {
    return await axios({
      method: HTTP_METHODS?.PUT,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.specialityTemplates.deleteTemplateAfterMapping}?departmentId=${departmentId}&testId=${testId}`
    })
  }


  getApprovalsList(emailId: any, approvalType: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.approvalHierarchy.pendingApprovalsList}?mailId=${emailId}&approvalType=${approvalType}`,
    });
  }
  async appointmentsList(objFilters: any) {
    try {
      const { dates, search, status, limit, skip } = objFilters;

      // Create a new URLSearchParams object
      const params: any = new URLSearchParams();
      // Append parameters only if they exist
      if (limit) params.append("limit", limit);
      if (skip) params.append("skip", skip * limit);
      if (dates) {
        params.append("from", moment(dates[0]).unix())
        params.append("to", moment(dates[1]).unix())
      };

      if (status) params.append("status", status);
      if (search) params.append("inputSearch", search);


      // Build the request URL with query parameters
      const queryString = params.toString() ? `?${params.toString()}` : "";

      const objresult: any = await axios({
        method: HTTP_METHODS.GET,
        url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.appointmentsList}${queryString}`,
      });
      return objresult?.data;
    } catch (error) {

    }
  }

  getCAPAppointmentsAppUserDisplayId(facilityId: string, appUserId: any, authToken?: string) {
    let headers: any = {
      "Content-Type": "application/json",
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getCAPAppointmentsAppUserDisplayId}/${appUserId}/facility/${facilityId}`
    })
  }

  getOrderByVisitId(visitId: any, facilityId: string, orderDisplayId?: string, authToken?: string) {
    let headers: any = {
      "Content-Type": "application/json",
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }

    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getOrderByVisitId}/${visitId}?facilityId=${facilityId}`,//&orderDisplayId=${orderDisplayId}
      headers
    });
  }
  getWorkFlowStatusByOrderId(orderId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getWorkFlowStatusByorderId}/${orderId}/workflow/status`
    })
  }
  bookAppointmentsList(params = {}, facilityId: string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.bookanappointmentByFacility}/${facilityId}`,
      params
    });
  }
  bookAnAppointments(data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.bookanappointment}`,
      data
    });
  }
  getResourceFromEMR(resourceId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.emrResource.getResourceFromEMR}?resourceId=${resourceId}`
    })
  }

  getDailySummaryReport(params = {}) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getDailySummaryReport}`,
      data: params
    })
  }


  async updateOrderDetailsToCap(orderId: any, capAppointmentId: any) {
    return await axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.updateOrderDetailsToCap}/${orderId}/capAppointment/update/${capAppointmentId}`
    });
  }
  updateCustomerDataByCAPAppointmentId(bookAppointmentId: any, data: any) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.updateCustomerInfoByCAPAppointmentId}/${bookAppointmentId}`,
      data,
    });
  }
  getCapAppointmentByAppointmentId(capId: any, authToken?: string) {
    let headers: any = {
      "Content-Type": "application/json",
    };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getCapAppointmentByAppointmentId}/${capId}`
    })
  }
  getOrderChartsList(facilityId: string, startDate: number, endDate: number) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.orderCharts}?facilityId=${facilityId}&startEpoch=${startDate}&endEpoch=${endDate}`,
    });
  }
  trackApprovalLog(sourceId: any) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.approvalHierarchy.approvalTrack}?sourceId=${sourceId}`,
    });
  }

  updateNoOfCancelDaysToOrder(orderId: any, NoOfCancelDays: number) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.updateCancellationDaysByOrderId}/${orderId}/days/${NoOfCancelDays}`
    });
  }

  async updateReferralInfo(orderId: string, data: any) {
    return await axios({
      method: HTTP_METHODS.PATCH,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.updateReferralInfo}/${orderId}`,
      data
    });
  };

  async getOrdersFromDashboard(payload: any): Promise<any> {
    try {
      const { limit, search, skip, orderType, dates, orderId, billType, myOrders } = payload;
      // Create a new URLSearchParams object
      const params: any = new URLSearchParams();
      // Append parameters only if they exist
      if (limit) params.append("limit", limit);
      if (search) params.append("search", search);
      if (skip) params.append("skip", skip);
      if (orderType) params.append("orderType", orderType);
      if (billType) params.append("billType", billType);
      if (dates) params.append("dates", dates);
      if (orderId) params.append("orderId", orderId);
      params.append("myOrders", myOrders);
      // Build the request URL with query parameters
      const queryString = params.toString() ? `?${params.toString()}` : "";
      const result = await axios({
        method: HTTP_METHODS.GET,
        url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getOrdersList}${queryString}`
      });
      return result?.data;
    } catch (error: any) {
      console.error(error);
      throw new Error(error.message);
    }
  };

  async getOrdersCharts(payload: any): Promise<any> {
    try {
      const { prismUHID, startDate, endDate } = payload;
      // Create a new URLSearchParams object
      const params: any = new URLSearchParams();
      // Append parameters only if they exist
      if (prismUHID) params.append("prismUHID", prismUHID);
      if (startDate) params.append("startDate", moment(startDate).unix());
      if (endDate) params.append("endDate", moment(endDate).unix());
      // Build the request URL with query parameters
      const queryString = params.toString() ? `?${params.toString()}` : "";
      const result = await axios({
        method: HTTP_METHODS.GET,
        url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getOrderChartsList}${queryString}`
      });
      return result?.data;
    } catch (error: any) {
      console.error(error);
      throw new Error(error.message);
    }
  };

  async getOrdersCount(payload: any): Promise<any> {
    try {
      const { prismUHID, startDate, endDate } = payload;
      // Create a new URLSearchParams object
      const params: any = new URLSearchParams();
      // Append parameters only if they exist
      if (prismUHID) params.append("prismUHID", prismUHID);
      if (startDate) params.append("startDate", moment(startDate).unix());
      if (endDate) params.append("endDate", moment(endDate).unix());
      // Build the request URL with query parameters
      const queryString = params.toString() ? `?${params.toString()}` : "";
      const result = await axios({
        method: HTTP_METHODS.GET,
        url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getOrderCountList}${queryString}`
      });
      return result?.data;
    } catch (error: any) {
      console.error(error);
      throw new Error(error.message);
    }
  };

  getTemplateByFacility(testId: string, departmentId: string, facilityId: string) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.specialityTemplates.listByFacility}`,
      data: { "departmentId": departmentId, "testId": testId, "facilityId": facilityId }
    })
  }

  async getTemplatesForFacility(departmentId: string) {
    const result: any = await axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.specialityTemplates.templatesForFacility}?departmentId=${departmentId}`
    });
    return result;
  }

  async getMapTemplateForTest(testId: string, departmentId: string) {
    const result: any = await axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.specialityTemplates.getMapTemplateForTest}?departmentId=${departmentId}&testId=${testId}`
    });
    return result;
  }

  getOrderDetailsByBookAppointmentId(bookAppointmentId: string) {
    return axios({
      method: HTTP_METHODS.GET,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.getOrderDetailsByBookAppointmentId}/${bookAppointmentId}`,
    });
  }
  updateOrderRemarks(orderId: any, objRemarks: string, objStatus: string) {
    return axios({
      method: HTTP_METHODS.POST,
      url: `${this.ordersConfig.url}/${this.ordersConfig.path.orders.updateOrderRemarks}/${orderId}`,
      data: { remarks: objRemarks, status: objStatus },
    });
  }
}
const ordersService = new OrdersService();
export default ordersService;
