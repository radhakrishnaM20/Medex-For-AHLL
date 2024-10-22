import { Injectable } from '@nestjs/common';
import { Collection, Db, MongoClient } from 'mongodb';

@Injectable()
export class MedexMongoService {
  medexMongoClient: MongoClient;
  AHLL_MONGODB_NAME = 'ahll';

  medexAhllDb: Db;

  AHLL_MONGO_MASTERS_COLLECTION_NAME = 'masters';

  async onModuleInit(): Promise<void> {
    try {
      this.medexMongoClient = await MongoClient.connect(
        process.env.MEDEX_MONGO_URL,
      );
      this.medexAhllDb = this.medexMongoClient.db(this.AHLL_MONGODB_NAME);
      // this.cronjob();
      // console.log(`connected to IAM DB successfully ${this.AHLL_MONGODB_NAME}`);
    } catch (e) {
      // console.log('Error ', e);
    }
  }

  getMastersCollection(): Collection {
    return this.medexAhllDb.collection(this.AHLL_MONGO_MASTERS_COLLECTION_NAME);
  }
}
