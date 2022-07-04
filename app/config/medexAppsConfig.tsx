class CONFIG {
    getEmrStudioUrl() {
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

    getScmUrl() {
        switch (process.env.NEXT_PUBLIC_MEDE_ENV) {
            case "play":
                return "https://rise.hng.co.in/SupplyChainManagement/indentlanding";
            case "test":
                return "https://scm.test.medeintegra.app";
            case "demo":
                return "https://scm.demo.medeintegra.app";
            case "prod":
                return "https://scm.medeintegra.app";
        }
    }


}

const MedexAppsConfig = new CONFIG();
export default MedexAppsConfig;

