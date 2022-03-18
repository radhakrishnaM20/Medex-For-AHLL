import { Injectable, OnModuleInit } from "@nestjs/common";
import { MedeConfigService, MedePubSubConfig } from "../appcommons/mede-config.service";
import { PubSub } from "@google-cloud/pubsub";
import { SubscriberClient } from "@google-cloud/pubsub/build/src/v1";

@Injectable()
export class MedePubSubService implements OnModuleInit{
  pubSubClient;
  ordersTopicName: string;

  googleCloudProjectId;
  formattedSubscription;
  subscriberClient;

  constructor(
    private readonly configService: MedeConfigService
  ) {
  }

  async onModuleInit() {
    const config: MedePubSubConfig = this.configService.getMedePubSubConfig();
    this.ordersTopicName = config.ordersTopicName;
    this.pubSubClient = new PubSub({ projectId: config.projectId });

    this.subscriberClient = new SubscriberClient({ projectId: config.projectId });
    try {
      const [topic] = await this.pubSubClient.createTopic(this.ordersTopicName);
      console.log(`Topic ${topic.name} created.`);
    } catch (err) {
      console.log("Error while creating topic " + this.ordersTopicName + err);
    }
    
  }

  async publishOrderToPubSub(medexOrderId: string): Promise<any> {
    const reqData = {medexOrderId};
    const data = JSON.stringify(reqData);
    const dataBuffer = Buffer.from(data);
    const messageId = await this.pubSubClient.topic(this.ordersTopicName).publish(dataBuffer);
    console.log(`Order message published to PubSub, msg id ---> ${messageId}`);
    return messageId;
  } 

  async parsePubSubMessage(body: any){
    console.log("request body from pubsub", body);
    return JSON.parse(new Buffer(body.message.data, 'base64').toString());
  }

}
