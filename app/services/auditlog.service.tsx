import axios from "axios";

import configService from "../config";
import { HTTP_METHODS } from "../constants";

class AuditLogsService {
  #usersConfig;
  constructor() {
    this.#usersConfig = configService.orders();
  }
  async getAuditLogItem(payload: any) {
    try {
        const { collection, documentId } = payload;
      // Create a new URLSearchParams object
      const params: any = new URLSearchParams();
      
      // Append parameters only if they exist
      if (collection) params.append("collection", collection);
      if (documentId) params.append("documentId", documentId);

      // Build the request URL with query parameters
      const queryString = params.toString() ? `?${params.toString()}` : "";
      let result: any = await axios({ method: HTTP_METHODS.GET, url: `${this.#usersConfig.url}/${this.#usersConfig.path.auditLogs.getAuditLogs}${queryString}`});
      return result.data;
    } catch (error: any) {
      console.error(error);
      throw new Error(error.message);
    }
  }
};


export default AuditLogsService;
