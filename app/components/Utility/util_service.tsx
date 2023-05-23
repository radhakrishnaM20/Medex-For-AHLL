class UtilService {
    constructor() { }
    
    getDisplayName(title: string, fullName?: string, firstName?: string, middleName?: string, lastName?: string) {
        const list = [];
        if(title) {
          list.push(title === 'Baby' ? `${title} Of` : title);
        }
        if(fullName) list.push(fullName);
        else {
          if(firstName) list.push(firstName);
          if(middleName) list.push(middleName);
          if(lastName) list.push(lastName);
        }
        return list.join(" ");
    }
  }
  
  const utilService = new UtilService();
  export default utilService;
  