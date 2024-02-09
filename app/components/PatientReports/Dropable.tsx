// components/DroppableBox.js
import React from 'react';
import { Content } from 'antd/lib/layout/layout';

const DroppableBox = ({ children, onDrop }: any) => {

    const handleDrop = (e: any) => {
        e.preventDefault();
        const itemName = e.dataTransfer.getData('itemName');
        const itemId = e.dataTransfer.getData('itemId');
        onDrop(itemName);
    };

    const handleDragOver = (e: any) => {
        e.preventDefault();
    };


    return (
        <>
            <div
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                className="bg-gray-300 p-4 overflow-scroll w-full rounded"
            >
                <h2 className="bg-gray-300">Selected Order List Items</h2>
                <div className='text-sm'>{children}</div>
            </div>
        </>
    );
};

export default DroppableBox;
