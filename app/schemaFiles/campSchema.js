// @ts-nocheck
const ClientRequirement=[{
    clientRequirement:"",
    cost:0,
    quantity:0
}]
const Equipment=[{
    equipment:"",
    cost:0,
    quantity:0
}]
const ManPower=[{
    manPower:"",
    cost:0,
    quantity:0
}]
const Material=[{
    material:"",
    cost:0,
    quantity:0
}]

export const campCreationSchema ={
    campName:"",
    fromDate:0,
    toDate:0,
    campLocation:"",
    campSize:0,
    performingCentre:[],
    region:{},
    corporateInfo:{},
    agreementInfo:[],
    packageInfo:[],
    corporateSpocInfo:{},
    ahllSpocInfo:[],
    mapPower:ManPower,
    equipment:Equipment,
    material:Material,
    clientRequirement:ClientRequirement
}
