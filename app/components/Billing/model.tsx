import { useState, useEffect } from 'react';
import styled from "styled-components";
import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';

const Model = ({ show, onClose, children }: any) => {
    const [isBrowser, setIsBrowser] = useState(false);
    
    const handleCloseClick = (e: any) => {
        // e.preventDefault();
        setIsBrowser(()=>false);
        onClose();
    };

    return (
        <>
            <Transition.Root show={show ? show : false} as={Fragment} >
                <Dialog as="div" className="fixed z-10 inset-0 overflow-y-auto" onClose={(e:any)=>handleCloseClick(e)}>
                    <div className="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0"
                            enterTo="opacity-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100"
                            leaveTo="opacity-0"
                        >
                            <Dialog.Overlay className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
                        </Transition.Child>

                        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">
                            &#8203;
                        </span>
                        <div className="flex justify-center items-center">
                            <div className="spinner-grow inline-block w-8 h-8 bg-current rounded-full opacity-0" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                        </div>

                    </div>
                </Dialog>
            </Transition.Root>
        </>
    )


};

const StyledModalBody = styled.div`
  padding-top: 10px;
`;

const StyledModalHeader = styled.div`
  display: flex;
  justify-content: flex-end;
  font-size: 25px;
`;

const StyledModal = styled.div`
  background: white;
  width: 500px;
  height: 600px;
  border-radius: 15px;
  padding: 15px;
`;
const StyledModalOverlay = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: rgba(0, 0, 0, 0.5);
`;

export default Model;