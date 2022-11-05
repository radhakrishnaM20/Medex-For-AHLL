class CONFIG {
  constructor() {}
  getAudience() {
    switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
      case "play":
        return "https://play.medeintegra.dev";
      case "test":
        return "https://test.medeintegra.dev";
      case "demo":
        return "https://demo.medeintegra.dev";
      case "prod":
        return "https://medeintegra.dev";
    }
  }

  // doctorTariffPlanService() {
  //   const configObj = {
  //     url: "https://orders.play.medeintegra.dev",
  //     // url: "http://localhost:3002",

  //     path: {
  //       exchangeToken: "ahll/token/exchange",
  //       ahllEmployer: {
  //         createDoctorTariffPlan: "doctorTariffPlan/createDoctorTariffPlan",
  //         getAllDoctorTariffPlan: "doctorTariffPlan/getAllDoctorTariffPlan",
  //         getDoctorTariffPlanById: "doctorTariffPlan/doctorTariffPlanById",
  //         getActiveTariffPlan: "doctorTariffPlan/getActiveDoctorTariffPlan",
  //         updateDoctorTariffPlanById:
  //           "doctorTariffPlan/updateDoctorTariffPlanById",
  //         deleteDoctorTariffPlanById:
  //           "doctorTariffPlan/deleteDoctorTariffPlanById",
  //         getVisitType: "doctorTariffPlan/visitType",
  //       },
  //     },
  //   };
  //   this.getAudience();
  //   return configObj;
  // }
}
const doctorTariffPlanService = new CONFIG();
export default doctorTariffPlanService;
