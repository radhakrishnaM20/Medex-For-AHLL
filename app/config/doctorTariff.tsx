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

  // doctorTariffService() {
  //   const configObj = {
  //     url: "https://orders.play.medeintegra.dev",
  //     // url: "http://localhost:3002",

  //     path: {
  //       exchangeToken: "ahll/token/exchange",
  //       ahllEmployer: {
  //         createDoctorTariff: "doctorTariffs/createDoctorTariff",
  //         getAllDoctorTariff: "doctorTariffs/getAllDoctorTariff",
  //         doctorTariffByDoctorTariffId: "doctorTariffs/doctorTariffId",
  //         getDoctorTariffBySearchText:
  //           "doctorTariffs/getDoctorTariffBySearchText",
  //         updateDoctorTariffByDoctorTariffId:
  //           "doctorTariffs/updateDoctorTariffByDoctorTariffId",
  //         deleteDoctorTariffByDoctorTariffId:
  //           "doctorTariffs/deleteDoctorTariffByDoctorTariffId",
  //       },
  //     },
  //   };
  //   this.getAudience();
  //   return configObj;
  // }
}
const doctorTariffService = new CONFIG();
export default doctorTariffService;
