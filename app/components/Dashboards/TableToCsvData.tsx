import React from 'react';



function TableToCsvData( tableDataForMapping:any ) {
    function convertTableToCSV(table:any) {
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

    function downloadCSV(csv:any, filename:any) {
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
        const table = tableDataForMapping
        const csv = convertTableToCSV(table);
        downloadCSV(csv, 'table.csv');
    };

    return (
        <div>
            <button onClick={handleDownload}>Export as CSV</button>
            <table >
                {/* Your table content here */}
            </table>
        </div>
    );
}

export default TableToCsvData;
