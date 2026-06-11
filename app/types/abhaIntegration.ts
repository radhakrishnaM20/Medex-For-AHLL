// types.ts

export enum AbhaStep {
  CHECK_ABHA = 1,
  CREATE_ABHA = 2,
  CREATE_ADDRESS = 3,
  PROFILE = 4,
}

export interface AbhaProfile {
  abhaNumber?: string;
  preferredAbhaAddress?: string;
  name?: string;
  gender?: string;
  dob?: string;
  mobile?: string;
  xToken?: string;
}