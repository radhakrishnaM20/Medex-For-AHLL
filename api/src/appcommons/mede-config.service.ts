import { Injectable } from "@nestjs/common";

export class MedeMongoConfig {
    url: string;
    name: string;
    collections: { [collectionName: string]: string };
}

export class Endpoints {
    casesheetIdUrl: string;
    videoConsultRoomIdUrl: string;
}

export class MedeAuthConfig {
    audience: string;
    issuer: string;
}

export class MedePubSubConfig {
    projectId: string;
    ordersTopicName: string;
}


@Injectable()
export class MedeConfigService {


    getMedeAuth(): MedeAuthConfig {
        switch (process.env.MEDE_ENV) {
            case "local":
                return {
                    audience: 'https://play.medeintegra.dev',
                    issuer: 'https://auth.sandbox.medeintegra.dev/'
                };
            case "play":
                return {
                    audience: 'https://play.medeintegra.dev',
                    issuer: 'https://auth.sandbox.medeintegra.dev/'
                };
            case "test":
                return {
                    audience: 'https://test.medeintegra.dev',
                    issuer: 'https://auth.sandbox.medeintegra.dev/'
                };
            case "demo":
                return {
                    audience: 'https://demo.medeintegra.dev',
                    issuer: 'https://oauth.medeintegra.dev/'
                };
            case "prod":
                return {
                    audience: 'https://medeintegra.dev',
                    issuer: 'https://oauth.medeintegra.dev/'
                };
        }
    }

    getMedexJwksURI() {
        switch (process.env.MEDE_ENV) {
            case "local":
                return "https://auth.sandbox.medeintegra.dev/.well-known/jwks.json";
            case "play":
                return "https://auth.sandbox.medeintegra.dev/.well-known/jwks.json";
            case "test":
                return "https://auth.sandbox.medeintegra.dev/.well-known/jwks.json";
            case "demo":
                return "https://oauth.medeintegra.dev/.well-known/jwks.json";
            case "prod":
                return "https://oauth.medeintegra.dev/.well-known/jwks.json";
        }
    }

    getMedexOauthJwksUri() {
        switch (process.env.MEDE_ENV) {
            case "local":
                return "https://iam.play.medeintegra.dev/oauth/.well-known/jwks.json";
            case "play":
                return "https://iam.play.medeintegra.dev/oauth/.well-known/jwks.json";
            case "test":
                return "https://iam.test.medeintegra.dev/oauth/.well-known/jwks.json";
            case "demo":
                return "https://iam.demo.medeintegra.dev/oauth/.well-known/jwks.json";
            case "prod":
                return "https://iam.medeintegra.dev/oauth/.well-known/jwks.json";
        }
    }

    getMedexOauthIssuer() {
        switch (process.env.MEDE_ENV) {
            case "local":
                return "https://iam.play.medeintegra.dev";
            case "play":
                return "https://iam.play.medeintegra.dev";
            case "test":
                return "https://iam.test.medeintegra.dev";
            case "demo":
                return "https://iam.demo.medeintegra.dev";
            case "prod":
                return "https://iam.medeintegra.dev";
        }
    }

    getMedeMongoConfig(): MedeMongoConfig {
        switch (process.env.MEDE_ENV) {
            case "local":
                return {
                    "url": process.env.MEDE_MONGO_URL,
                    "name": "orders",
                    "collections": {
                        "orders": "mede-orders",
                        "subscriptions": "subscriptions",
                    }
                };
            case "play":
                return {
                    "url": process.env.MEDE_MONGO_URL,
                    "name": "orders",
                    "collections": {
                        "orders": "mede-orders",
                        "subscriptions": "subscriptions",
                    }
                };
            case "test":
                return {
                    "url": process.env.MEDE_MONGO_URL,
                    "name": "orders",
                    "collections": {
                        "orders": "mede-orders",
                        "subscriptions": "subscriptions",
                    }
                };
            case "demo":
                return {
                    "url": process.env.MEDE_MONGO_URL,
                    "name": "orders",
                    "collections": {
                        "orders": "mede-orders",
                        "subscriptions": "subscriptions",
                    }
                };
            case "prod":
                return {
                    "url": process.env.MEDE_MONGO_URL,
                    "name": "orders",
                    "collections": {
                        "orders": "mede-orders",
                        "subscriptions": "subscriptions",
                    }
                };
        }
    }

    getMedePubSubConfig(): MedePubSubConfig {
        switch (process.env.MEDE_ENV) {
            case "local":
                return {
                    projectId: process.env.MEDEX_GCP_PROJECT_ID,
                    ordersTopicName: "orders-play",
                }
            case "play":
                return {
                    projectId: process.env.MEDEX_GCP_PROJECT_ID,
                    ordersTopicName: "orders-play",
                }
            case "test":
                return {
                    projectId: process.env.MEDEX_GCP_PROJECT_ID,
                    ordersTopicName: "orders-test",
                }
            case "demo":
                return {
                    projectId: process.env.MEDEX_GCP_PROJECT_ID,
                    ordersTopicName: "orders-demo",
                }
            case "prod":
                return {
                    projectId: process.env.MEDEX_GCP_PROJECT_ID,
                    ordersTopicName: "orders",
        }
    }
}
}
