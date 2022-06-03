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

  employerService() {
    const configObj = {
      // url:"https://orders.play.medeintegra.dev",
      url: "https://orders.play.medeintegra.dev",
      path: {
        exchangeToken: "ahll/token/exchange",
        ahllEmployer: {
          createEmployer: "employeraggrements/create",
          getEmployers: "employeraggrements/list",
          getEmployerByAgrementid: "employeraggrements/aggrement",
          updateEmployerByAgrementId: "employeraggrements/update",
          deleteEmployerAgrementById: "employeraggrements/delete",
          getEmployerSettings: "employeraggrements/employer",
          getEmployerByEmployerId: "employeraggrements/employer",
          // getRateCard: "rateCard/list",
        },
      },
    };
    this.getAudience();
    return configObj;
  }
}
const configService = new CONFIG();
export default configService;

// https://orders.play.medeintegra.dev/employer/create
// https://orders.play.medeintegra.dev/employer/list
// https://orders.play.medeintegra.dev/employer/aggrement/aggrementId
// https://orders.play.medeintegra.dev/employer/update/aggrementId
// https://orders.play.medeintegra.dev/employer/delete/aggrementId
