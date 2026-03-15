export interface EmployerInfo {
  employeeId: string
  employerId: string
  employerName: string
  documents: any[]
  employerAddress: string
}

export const defaultEmployerInfo: EmployerInfo = {
  employeeId: "",
  employerId: "",
  employerName: "",
  documents: [],
  employerAddress: ""
}
