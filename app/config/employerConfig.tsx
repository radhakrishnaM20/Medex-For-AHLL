class CONFIG {
  constructor() { }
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

  // employerService() {
  //   const configObj = {
  //     //url:"http://localhost:3002",
  //      url:"https://iam.play.medeintegra.dev",
  //     //url: "https://orders.play.medeintegra.dev",
  //     path: {
  //       exchangeToken: "ahll/token/exchange",
  //       ahllEmployer: {
  //         sponsorAgreements:"sponsor/agreements",
  //         PackagesByAgreementId:"sponsor/agreements",
  //         createEmployer: "employer-agreements/create",
  //         getEmployers: "employer-agreements/list",
  //         getEmployerByAgrementid: "employer-agreements/agreement",
  //         updateEmployerByAgrementId: "employer-agreements/update",
  //         deleteEmployerAgrementById: "employer-agreements/delete",
  //         getEmployerSettings: "employer-agreements/employer",
  //         getEmployerByEmployerId: "employer-agreements/employer",
  //         createPackage: "employer-agreements/create/package",
  //         getPackages: "employer-agreements/getpackages",
  //         getPackageById: "employer-agreements/getpackageByPackageId",
  //         packageByText: "employer-agreements/package",
  //       },
  //     },
  //   };
  //   this.getAudience();
  //   return configObj;
  // }
}


const configService = new CONFIG();
export default configService;

// https://orders.play.medeintegra.dev/employer/create
// https://orders.play.medeintegra.dev/employer/list
// https://orders.play.medeintegra.dev/employer/aggrement/aggrementId
// https://orders.play.medeintegra.dev/employer/update/aggrementId
// https://orders.play.medeintegra.dev/employer/delete/aggrementId
