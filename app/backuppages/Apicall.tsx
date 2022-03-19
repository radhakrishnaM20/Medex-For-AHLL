import type { NextPage } from 'next';
import { useEffect, useState } from 'react';
import {useRouter} from "next/router";
import axios from 'axios';
const Apicall: NextPage = () => {
 

  const [posts, setPosts] = useState([]);



useEffect(() => {
  const fetchPosts = async () => {
    const response = await fetch('https://iam.play.medeintegra.dev/users/search?phoneNumber=7884487862');
    const postsData = await response.json();
    setPosts(postsData);
    console.log(postsData);
    console.log(posts);
  };
  fetchPosts();
}, []);
    

  return (
    <>
       

       
    </>
  )
  }

export default Apicall
