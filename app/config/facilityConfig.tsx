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

  facilitySettings() {
    const configObj = {
      url: "https://orders.play.medeintegra.dev/",
      path: {
        exchangeToken: "ahll/token/exchange",
        ahllfacility: {
          getFacilityRateCardList: "facility/list",
          createFacilityRatecards: "facility/create",
          updateFacilityRatecards: "facility/update",
        },
      },
    };
    this.getAudience();
    return configObj;
  }
}

const configService = new CONFIG();
export default configService;
