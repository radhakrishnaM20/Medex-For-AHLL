import React from 'react';



function TableToCsvData({ tableId }) {
    function convertTableToCSV(table) {
        const csv = [];
        const rows = table.getElementsByTagName('tr');

        for (let i = 0; i < rows.length; i++) {
            const row = [];
            const cols = rows[i].querySelectorAll('td, th');

            for (let j = 0; j < cols.length; j++) {
                const data = cols[j].innerText.replace(/"/g, '""');
                row.push('"' + data + '"');
            }

            csv.push(row.join(','));
        }

        return csv.join('\n');
    }

    function downloadCSV(csv, filename) {
        const csvFile = new Blob([csv], { type: 'text/csv' });
        const downloadLink = document.createElement('a');
        downloadLink.download = filename;
        downloadLink.href = window.URL.createObjectURL(csvFile);
        downloadLink.style.display = 'none';
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
    }

    const handleDownload = () => {

        console.log(tableId,'data conint to')
        // const table = document.getElementById(tableId);
        // const csv = convertTableToCSV(table);
        // downloadCSV(csv, 'table.csv');
    };

    return (
        <div>
            <button onClick={handleDownload}>Export as CSV</button>
            <table id={tableId}>
                {/* Your table content here */}
            </table>
        </div>
    );
}

export default TableToCsvData;
