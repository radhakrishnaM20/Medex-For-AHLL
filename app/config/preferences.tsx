class CONFIG {
  constructor() { }

  // preferences() {
  //   const configObj: any = {
  //     path: {
  //       exchangeToken: "ahll/token/exchange",
  //       callPreferences: {
  //         preference: "preferences",
  //         preferenceRegestrationFee: "preferences/preferenceType/USER_REGISTRATION_FEE",
  //       },
  //     },
  //   };
  //   switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
  //     case "local":
  //       configObj.url = "http://localhost:3002";
  //       break;
  //     case "play":
  //       configObj.url = "https://iam.play.medeintegra.dev";
  //       break;
  //   }
  //   return configObj;
  // }
}
const preferences = new CONFIG();
export default preferences;
