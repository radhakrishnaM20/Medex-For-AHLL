
(async () => {
  const browser = await puppeteer.launch({ headeless: false });
  const page = await browser.newPage();
  await page.goto(
    "https://ahll.play.medeintegra.app/print/cashPdf?orderId=${orderId}&authToken=${exchangeToken}&paymentIdDup=${compareWithPaymentId}"
  );
  // await page.pdf({ path: "apollo.pdf"});
  await page.pdf({
    path: "apollo.pdf",
    displayHeaderFooter: true,
    headerTemplate: `<span style="float:left; margin-left:20px; font-size:10px;">Apollo Logo</span>
    <span style="margin-left: 200px; font-size: 12px;">kondapur</span>
    <span style="margin-left: 190px; font-size: 10px; color:green;" class="date"></span>
    `,
    footerTemplate: `<span style="float: left;color:    #A0A0A0; font-size:6px; margin-left:20px; width:45%; line-height: 10px; font-family: Arial, Helvetica, sans-serif;">
    Facility: Kondapur clinic
    Address : 1-1-2A, Kondapur , Hyderabad , 500090 , Telangana APOLLO SPECIALTY HOSPITALS PRIVATE LIMITED
    Visit Us:www.apollocradle.com || Write to us :Kondapur@apollocradle.com
    Regd.Office : 1-10-162/2 , Kondapur , Hyderabad , 500090, Telangana
    </span>
    <span style="margin-left:80px; font-size:6px; margin-right:10px; line-height: 10px; color: #A0A0A0; font-family: Arial, Helvetica, sans-serif;">
    GSTIN:36AADCN1803G1ZU
    Address: 1-1-2A, Kondapur , Hyderabad , 500090 , Telangana
    </span>`,
    margin: {
      top: "100px",
      bottom: "100px",
      right: "10px",
      left: "10px",
    },
  });
  await browser.close();
})();