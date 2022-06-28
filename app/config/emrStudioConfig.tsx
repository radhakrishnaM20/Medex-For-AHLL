class CONFIG {
    constructor() {}
    getAudience() {
      switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
        case "play":
          return "https://play.emr.studio";
        case "test":
            return "https://test.emr.studio";
        case "demo":
            return "https://demo.emr.studio";
        case "prod":
            return "https://emr.studio";
      }
    }
  
   
  }
  const configService = new CONFIG();
  export default configService;

  