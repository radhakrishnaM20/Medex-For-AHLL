class UtilService {
    constructor() { }
    
    getDisplayName(title: string, fullName?: string, firstName?: string, middleName?: string, lastName?: string, babyOf?: string) {
        const list = [];
        if(fullName) list.push(fullName);
        else if(title) {
          list.push(title === 'Baby' ? `${title} Of` : title);
        }
        else if(!firstName && !middleName && !lastName && babyOf) list.push(babyOf);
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
  