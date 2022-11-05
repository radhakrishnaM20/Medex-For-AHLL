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

  creditNoteService() {
    const configObj = {
      // url:"https://orders.play.medeintegra.dev",
      url: "https://orders.play.medeintegra.dev",
      path: {
        exchangeToken: "ahll/token/exchange",
        ahllEmployer: {
          createCreditNote: "credit-notes/create",
          crditNoteList: "credit-notes/list",
          getCreditNoteByCrditNoteId: "credit-notes/creditnote",
          getCreditNoteByPatientId: "credit-notes/creditnoteBypatientId",
          creditnoteByOrderId: "credit-notes/creditnoteByOrderId"
        },
      },
    };
    this.getAudience();
    return configObj;
  }
}
const configService = new CONFIG();
export default configService;
