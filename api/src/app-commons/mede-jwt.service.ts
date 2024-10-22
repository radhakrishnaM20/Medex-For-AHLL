import { Injectable } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';
import * as jwksClient from 'jwks-rsa';
import { JwksClient } from 'jwks-rsa';
import { MedeConfigService } from './mede-config.service';
import * as fs from 'fs';

@Injectable()
export class MedeAuthJwtService {
  jwksClient: JwksClient;

  constructor(private medeConfigService: MedeConfigService) {
    this.jwksClient = jwksClient({
      cache: true,
      // rateLimit: true,
      // jwksRequestsPerMinute: 5,
      jwksUri: this.medeConfigService.getMedexJwksURI(),
    });
  }

  getKey(header): Promise<string> {
    return new Promise((resolve, reject) => {
      this.jwksClient.getSigningKey(header.kid, function (err, key) {
        if (err) {
          reject(err);
          return;
        }
        // @ts-ignore
        const signingKey = key.publicKey || key.rsaPublicKey;
        resolve(signingKey);
      });
    });
  }

  verifyToken(token): Promise<object> {
    return new Promise(async (resolve, reject) => {
      try {
        //@ts-ignore
        const { header, payload } = jwt.decode(token, { complete: true });
        jwt.verify(
          token,
          await this.getKey(header),
          {
            audience: this.medeConfigService.getMedeAuth().audience,
            issuer: this.medeConfigService.getMedeAuth().issuer,
            algorithms: ['RS256'],
          },
          function (err, decoded) {
            if (err) {
              reject(err);
              return;
            }
            resolve(decoded);
          },
        );
      } catch (e) {
        reject(e);
      }
    });
  }

  verifyAppToken(token): Promise<object> {
    return new Promise(async (resolve, reject) => {
      try {
        //@ts-ignore
        const { header, payload } = jwt.decode(token, { complete: true });
        const publicKey = fs.readFileSync(
          './config/medex-sandbox-public.pem',
          'utf8',
        );
        jwt.verify(
          token,
          publicKey,
          {
            // audience: this.medeConfigService.getMedeAuth().audience,
            // issuer: this.medeConfigService.getMedeAuth().issuer,
            algorithms: ['RS256'],
          },
          function (err, decoded) {
            if (err) {
              // console.log('Error err ', err);
              reject(err);
              return;
            }
            resolve(decoded);
          },
        );
      } catch (e) {
        // console.log('Error ', e);
        reject(e);
      }
    });
  }

  decodeToken(token) {
    return jwt.decode(token);
  }
}
