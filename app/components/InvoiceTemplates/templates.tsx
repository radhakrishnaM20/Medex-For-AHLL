export const CreditInvoice=()=>{
    return `<body >
    <div class="flex row space-between">
        <img  src="./apollo-hospitals-logo.png" alt="">
        <div>
            <div>
                <button class="button button-1" onclick="window.print()">Print</button>
            </div>
        </div>
    </div>
    <h1 class="center">
            Credit Invoice
    </h1>
    <hr>

    <div class="flex row space-between ">
        <div class="flex column bold font-12">
            <p class="mb">Patient Name : <span >Nitesh</span></p>
            <p class="mb">Mobile No : <span >8431185185</span></p>
            <p class="mb">Email Id : <span >niteshtagadghar3@gmail.com</span></p>
            <p>Address : <span >Bidar</span></p>
            
        </div>
        <div class="flex column bold font-12">
            <p class="mb">Age : <span >28</span></p>
            <p class="mb">Gender: <span >Male</span></p>
            <p >UHID: <span >9921100221000</span></p>
        </div>
    </div>
    </div>
    <hr>
    <div class="font-12">
        <div class="grid center bold">
            <p>S.No</p>
            <p>Group</p>
            <p>Item Details</p>
            <p>Unit Price</p>
            <p>Quantity</p>
            <p>Price</p>
        </div>
        <div class="grid center">
            <p>1</p>
            <p>Laboratory</p>
            <p>Zinc</p>
            <p>2100</p>
            <p>2</p>
            <p>4200</p>
        </div>
        <div class="grid center">
            <p>2</p>
            <p>Laboratory</p>
            <p>Zinc</p>
            <p>2500</p>
            <p>3</p>
            <p>7500</p>
        </div>
    </div>
    <hr>
    <div class="font-12">
        <div class="grid center bold">
            <p>S.No</p>
            <p>Bill Paid</p>
            <p>Payment Mode</p>
            <p>Payment Status</p>
        </div>
        <div class="grid center">
            <p>1</p>
            <p>1000</p>
            <p>Net Banking</p>
            <p>Captured</p>
        </div>
    </div>
    <hr>
    <div class="columns4 center space-between font-12">
        <p class="bold">Bill amount : <span> 11700</span></p>
        <p class="bold">Billed to sponsor: <span> 1000</span></p>
        <p class="bold">Amount paid : <span> 1000</span></p>
        <p class="bold">Amount to Pay : <span> 9500</span></p>
    </div>
</body>`
}