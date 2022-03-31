export class MedeAuthMetaInfo {
    sub: string;
    azp: string;
    subName?: string;
    roles?: string[];
    createdBy: string;
    createdAt: number;
    updatedBy: string;
    updatedAt: number;
}

export class Client {
    clientType: string;
    clientName: string;
    clientId?: string;
    clientSecret: string;
    audiences: string[];
    accessTokenExpiresIn: number;
    canCreateRoles?: string[];
    metaInfo: MedeAuthMetaInfo
}

