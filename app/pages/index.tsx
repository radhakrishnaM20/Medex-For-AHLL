import type {NextPage} from 'next';
import HomePage from './home';
import resetPassword from './home/resetPassword/[username]';

const Home: NextPage = () => {
    console.log("Home Page Main");  

   
    return (
        
        <HomePage/>

        
    
    )
}

export default Home
