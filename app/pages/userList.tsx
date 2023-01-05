import React, { useState, useEffect } from "react";
import axios from "axios";
import InfiniteScroll from "react-infinite-scroll-component";
import skuservice from "../services/sku.service";
import { CheckIcon, SelectorIcon } from "@heroicons/react/solid";
import { Combobox } from "@headlessui/react";

const UserList = () => {
    const [users, setUsers] = useState<any>([]);
    const [nextusers, setNextUsers] = useState<any>([]);
    const [lastId, setLastId] = useState({ lastIndex: 0 });
    const [tempId, setTempId] = useState({ tempIndex: 0 });
    const [limit, setLimit] = useState(20);
    const [keyword, setKeyword] = useState("");
    const [query, setQuery] = useState("");
    const [hasMore, setHasMore] = useState(true);
    let scrollercount = 0;
    useEffect(() => {
        getUsers();
    }, [scrollercount, keyword]);

    const getUsers = async () => {
        // const response = await axios.get(
        //   `http://localhost:5000/users?search_query=${keyword}&lastId=${lastId}&limit=${limit}`
        // );
        const list = await skuservice.skuDataByTextOrCode(keyword);
        const newUsers = list?.data?.skus;
        setUsers([...users, ...newUsers]);
        setNextUsers([...users, ...newUsers.slice(0, 20)]);
        setTempId({ ...tempId, tempIndex: 20 });
        scrollercount = scrollercount + 20;
        setHasMore(true);
    };
    
    // const onEnterKeyHandler = (e: any) => {
    //     if(e.key === 'Enter'){
    //         console.log('onentervalcheck', e.target.value)
    //         alert("hi")
    //         setQuery(e.target.value)
    //     }

    // }

    const fetchMore = () => {
        setLastId({ ...lastId, lastIndex: (tempId?.tempIndex + 20) });
        // setNextUsers([...nextusers, ...users.slice(0, scrollercount)]);
        setNextUsers(
            nextusers.concat(users?.slice(tempId?.tempIndex, tempId?.tempIndex + limit))
        );
        setTempId({...tempId,tempIndex:tempId?.tempIndex+limit});
        // scrollercount = (scrollercount + 20);
        console.log(lastId, tempId?.tempIndex, "arrow");
    };

    const searchData = (e: any) => {
        e.preventDefault();
        setLastId({ ...lastId, lastIndex: 0 });
        setUsers([]);
        setKeyword(query);
    };

    return (
        <div className="container mt-5">
            <div className="columns">
                <div className="column is-centered">
                    <form onSubmit={searchData}>
                        <div className="field has-addons">
                            <div className="control is-expanded">
                                <input
                                    type="text"
                                    className="input"
                                    value={query}
                                    // onKeyDown = {(e: any) => {onEnterKeyHandler(e)} }
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="Find Something Here..."
                                />
                            </div>
                            <div className="control">
                                <button type="submit" className="button is-info">
                                    Search
                                </button>
                            </div>
                        </div>
                    </form>
                    <div className="w-96 absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-onPrimary py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                        <InfiniteScroll
                            dataLength={nextusers.length}
                            next={fetchMore}
                            hasMore={hasMore}
                            loader={<h4> <button onClick={fetchMore}>Loading... more</button></h4>}
                        >
                            <table className="table is-striped is-bordered is-fullwidth mt-2">
                                <thead>
                                    <tr>
                                        <th>No</th>
                                        <th>Name</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {nextusers.map((user: any, index: any) => (
                                        <tr key={index}>
                                            <td>{index + 1}</td>
                                            <td>{user.skuName}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </InfiniteScroll>
                    </div>
                </div>
            </div>
        
        </div>
    );
};

export default UserList;