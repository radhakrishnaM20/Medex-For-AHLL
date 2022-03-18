import { HttpException, HttpStatus, Injectable, NestMiddleware } from '@nestjs/common';

import { MedeAuthJwtService } from './mede-auth-jwt.service';
import * as moment from 'moment';

export class MedexMetaInfo {
  createdAt?: number;
  createdBy?: string;
  updatedAt?: number;
  updatedBy?: string;
  azp?: string;
  sub?: string;
  role?: string;
  appId?: string;
  facility?: any[];
  fullName?: string;
  email?: string;
}

@Injectable()
export class MedeAuthMiddleware implements NestMiddleware {

  constructor(
    private medeAuthJwt: MedeAuthJwtService,
  ) {
  }

  async use(req: any, res: any, next: () => void) {
    if (req.get('authorization')) {
      const tokenSplit = req.get('authorization').split(' ');
      const tokenType = tokenSplit[0];
      const authToken = tokenSplit[1];
      if (authToken) {
        let decodedToken;
        try {
          decodedToken = await this.medeAuthJwt.verifyToken(authToken);
        } catch (e) {
          throw new HttpException('Error verifying Authorization Token', HttpStatus.FORBIDDEN);
        }
        if (decodedToken) {
          req.headers.authtoken = authToken;
          req.headers.decodedToken = decodedToken;
          req.headers.metainfo = {
            updatedBy: decodedToken.sub,
            updatedAt: moment().unix(),
            // TODO : Get this from configuration
            sub: decodedToken.sub,
            azp: decodedToken.azp,
          };
          if (decodedToken.name) {
            req.headers.metainfo.subName = decodedToken.name;
          }
          if (decodedToken?.facility) {
            req.headers.metainfo.facility = decodedToken.facility;
          }
          if (decodedToken.email) {
            req.headers.metainfo.email = decodedToken.email;
          }
          if (decodedToken['https://medeintegra.app/roles']
            && decodedToken['https://medeintegra.app/roles'].length > 0
            && decodedToken['https://medeintegra.app/roles'][0]) {
            req.headers.metainfo.role = decodedToken['https://medeintegra.app/roles'][0];

            if (req.headers.metainfo.role && req.headers.metainfo.role === 'nri_doctor') {
              req.headers.metainfo.role = 'doctor';
            }
          } else if (decodedToken['https://consult.medeintegra.app/roles']
            && decodedToken['https://consult.medeintegra.app/roles'].length > 0
            && decodedToken['https://consult.medeintegra.app/roles'][0]) {
            req.headers.metainfo.role = decodedToken['https://consult.medeintegra.app/roles'][0];

            if (req.headers.metainfo.role && req.headers.metainfo.role === 'nri_doctor') {
              req.headers.metainfo.role = 'doctor';
            }
            console.log('req.headers.metainfo.role', req.headers.metainfo.role);
          }


          if (decodedToken['https://medeintegra.app/user_metadata']
            && decodedToken['https://medeintegra.app/user_metadata'].appId
          ) {
            req.headers.metainfo.appId = decodedToken['https://medeintegra.app/user_metadata'].appId;
          } else if (decodedToken['https://consult.medeintegra.app/user_metadata']
            && decodedToken['https://consult.medeintegra.app/user_metadata'].appId
          ) {
            req.headers.metainfo.appId = decodedToken['https://consult.medeintegra.app/user_metadata'].appId;
          }

          if (decodedToken['https://medeintegra.app/user_metadata']
            && decodedToken['https://medeintegra.app/user_metadata'].fullName
          ) {
            req.headers.metainfo.fullName = decodedToken['https://medeintegra.app/user_metadata'].fullName;
          } else if (decodedToken['https://consult.medeintegra.app/user_metadata']
            && decodedToken['https://consult.medeintegra.app/user_metadata'].fullName
          ) {
            req.headers.metainfo.fullName = decodedToken['https://consult.medeintegra.app/user_metadata'].fullName;
          }

          next();
        } else {
          throw new HttpException('Token Validation Failed', HttpStatus.FORBIDDEN);
        }
      } else {
        throw new HttpException('Authorization Token Required', HttpStatus.FORBIDDEN);
      }
    } else {
      throw new HttpException('Authorization Token Required', HttpStatus.FORBIDDEN);
    }
  }
}
