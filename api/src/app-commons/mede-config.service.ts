import { Injectable } from '@nestjs/common';

export class MedeAuthConfig {
  audience: string;
  issuer: string;
}

@Injectable()
export class MedeConfigService {
  getMedeAuth(): MedeAuthConfig {
    switch (process.env.MEDEX_ENV) {
      case 'local':
        return {
          audience: 'https://play.medeintegra.dev',
          issuer: 'https://iam.play.medeintegra.dev/',
        };
      case 'play':
        return {
          audience: 'https://play.medeintegra.dev',
          issuer: 'https://iam.play.medeintegra.dev/',
        };
      case 'test':
        return {
          audience: 'https://test.medeintegra.dev',
          issuer: 'https://iam.test.medeintegra.dev/',
        };
      case 'demo':
        return {
          audience: 'https://demo.medeintegra.dev',
          issuer: 'https://iam.demo.medeintegra.dev/',
        };
      case 'prod':
        return {
          audience: 'https://medeintegra.dev',
          issuer: 'https://iam.medeintegra.dev/',
        };
    }
  }

  getMedexJwksURI() {
    switch (process.env.MEDEX_ENV) {
      case 'local':
        return 'https://iam.play.medeintegra.dev/oauth/.well-known/jwks.json';
      case 'play':
        return 'https://iam.play.medeintegra.dev/oauth/.well-known/jwks.json';
      case 'test':
        return 'https://iam.test.medeintegra.dev/oauth/.well-known/jwks.json';
      case 'demo':
        return 'https://iam.demo.medeintegra.dev/oauth/.well-known/jwks.json';
      case 'prod':
        return 'https://iam.medeintegra.dev/oauth/.well-known/jwks.json';
      default:
        return 'https://iam.play.medeintegra.dev/oauth/.well-known/jwks.json';
    }
  }
}
