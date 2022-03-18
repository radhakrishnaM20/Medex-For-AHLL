import { Injectable, OnModuleInit } from "@nestjs/common";
import { MedeConfigService } from "./mede-config.service";
import { Collection, Db, MongoClient } from "mongodb";

@Injectable()
export class MedeMongoService implements OnModuleInit {
  MEDE_MONGO_URL: string;
  MedeMongoClient: MongoClient;

  MEDE_ORDERS_DB_NAME: string;  

  MEDE_ORDERS_COLLECTION_NAME: string;

  MEDE_ORDER_SUBSCRIPTION_COLLECTION_NAME: string;

  MedeOrderDb: Db;

  constructor(
    private config: MedeConfigService
  ) {
    const medeDBConfig = this.config.getMedeMongoConfig();
    this.MEDE_MONGO_URL = medeDBConfig.url;
    
    this.MEDE_ORDERS_DB_NAME = medeDBConfig.name;
    this.MEDE_ORDERS_COLLECTION_NAME = medeDBConfig.collections.orders;
    this.MEDE_ORDER_SUBSCRIPTION_COLLECTION_NAME = medeDBConfig.collections.subscriptions;

  }

  async onModuleInit(): Promise<void> {
    try {
      this.MedeMongoClient = await MongoClient.connect(this.MEDE_MONGO_URL);
      this.MedeOrderDb = this.MedeMongoClient.db(this.MEDE_ORDERS_DB_NAME);
      console.log("Connected to DB successfully with url ");
      

    } catch (e) {
      console.log("Error ", e);
    }
  }

  getMedeOrdersCollection(): Collection {
    return this.MedeOrderDb.collection(this.MEDE_ORDERS_COLLECTION_NAME);
  }

  getMedeOrderSubscriptionCollection(): Collection {
    return this.MedeOrderDb.collection(this.MEDE_ORDER_SUBSCRIPTION_COLLECTION_NAME);
  }

}
