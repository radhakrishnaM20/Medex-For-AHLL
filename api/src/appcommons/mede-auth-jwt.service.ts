import { Injectable } from '@nestjs/common';
import {MedeConfigService} from "./mede-config.service";
import * as jwt from "jsonwebtoken";
import * as jwksClient from "jwks-rsa";
import {JwksClient} from "jwks-rsa";


@Injectable()
export class MedeAuthJwtService {
    jwksOldClient: JwksClient;
    jwksClient: JwksClient;
    medexOauthJwksClient: JwksClient;

    constructor(
        private medeConfig: MedeConfigService
    ) {
        this.jwksOldClient = jwksClient({
            cache: true,
            rateLimit: true,
            jwksRequestsPerMinute: 5,
            jwksUri: "https://auth.medeintegra.dev/.well-known/jwks.json"
        });

        this.jwksClient = jwksClient({
            cache: true,
            rateLimit: true,
            jwksRequestsPerMinute: 5,
            jwksUri: this.medeConfig.getMedexJwksURI()
        });

        this.medexOauthJwksClient = jwksClient({
            cache: true,
            rateLimit: true,
            jwksRequestsPerMinute: 5,
            jwksUri: this.medeConfig.getMedexOauthJwksUri()
        });
    }

    getOldKey(header): Promise<string>{
        return new Promise( (resolve, reject) => {
            this.jwksOldClient.getSigningKey(header.kid, function(err, key) {
                if(err) {
                    reject(err);
                    return;
                }
                // @ts-ignore
                const signingKey = key.publicKey || key.rsaPublicKey;
                resolve(signingKey);
            });
        });
    }

    getKey(header): Promise<string>{
        return new Promise( (resolve, reject) => {
            this.jwksClient.getSigningKey(header.kid, function(err, key) {
                if(err) {
                    reject(err);
                    return;
                }
                // @ts-ignore
                const signingKey = key.publicKey || key.rsaPublicKey;
                resolve(signingKey);
            });
        });
    }

    getMedexOauthKey(header): Promise<string>{
        return new Promise( (resolve, reject) => {
            this.medexOauthJwksClient.getSigningKey(header.kid, function(err, key) {
                if(err) {
                    reject(err);
                    return;
                }
                // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                // @ts-ignore
                const signingKey = key.publicKey || key.rsaPublicKey;
                resolve(signingKey);
            });
        });
    }

    verifyToken(token): Promise<object>{
        return new Promise(async (resolve, reject) => {
            //@ts-ignore
            const {header, payload} = jwt.decode(token, {complete: true});
            const issuer = payload.iss;
            console.log("Issuer ", issuer);
            if(issuer === this.medeConfig.getMedexOauthIssuer()){
                // TODO : Audience check can be added
                jwt.verify(token, await this.getMedexOauthKey(header), {
                    algorithms: ["RS256"],
                }, function(err, decoded) {
                    if(err){
                        reject(err);
                        return;
                    }
                    resolve(decoded);
                });
            }
            else if(issuer === "https://auth.medeintegra.dev/"){
                jwt.verify(token, await this.getOldKey(header), {
                    algorithms: ["RS256"],
                }, function(err, decoded) {
                    if(err){
                        reject(err);
                        return;
                    }
                    resolve(decoded);
                });
            }
            else {
                jwt.verify(token, await this.getKey(header), {
                    audience: this.medeConfig.getMedeAuth().audience,
                    issuer: this.medeConfig.getMedeAuth().issuer,
                    algorithms: ['RS256']
                }, function(err, decoded) {
                    if(err){
                        reject(err);
                        return;
                    }
                    resolve(decoded);
                });
            }
        });
    }
}
