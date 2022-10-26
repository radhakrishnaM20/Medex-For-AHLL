import puppeteer from "puppeteer";

const PrintPage = () => {
  let orderId = "72bfb6fe-0177-4222-84b4-edd33a3f21a6";
  let exchangeToken =
    "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6IkIwNXhaUVVacUFRMnBRb3FqYkVfZ2VNaWZOa1RYTFRyQ0tiWHV6NHRkc00ifQ.eyJpc3MiOiJodHRwczovL2lhbS5wbGF5Lm1lZGVpbnRlZ3JhLmRldiIsInN1YiI6ImF1dGgwfDYyY2VmOWYwMDcwMzQxZmE3OTU4YTJhYSIsImF1ZCI6Imh0dHBzOi8vcGxheS5tZWRlaW50ZWdyYS5kZXYiLCJhenAiOiJlZjQ2MDRmOS0yMmI5LTQzMjktYjA4My00MDUyM2VkZmRmZTEiLCJndHkiOiJjbGllbnQtY3JlZGVudGlhbHMiLCJlbWFpbCI6ImFobGxAbWVkZWludGVncmEuYXBwIiwic2NvcGVzIjpbImZhY2lsaXR5X2FwcG9pbnRtZW50cyIsInBhdGllbnRfcmVnaXN0cmF0aW9uIiwibXlfcGF0aWVudHMiLCJub3RpZmljYXRpb25zIiwiaW52ZXN0aWdhdGlvbnMiLCJyZXNvdXJjZXMiLCJzZXR0aW5ncyJdLCJmYWNpbGl0eSI6eyJmYWNpbGl0eUlkIjoibWVkZXhfZmFjaWxpdHl8MDNkZTE2ODYtMTU5MC00ODIzLWExMzMtMjY4MmJkM2NhYjgwIiwiZmFjaWxpdHlOYW1lIjoiS29uZGFwdXIgQ2xpbmljIiwiZmFjaWxpdHlUeXBlIjoiYWhsbF9jbGluaWMifSwiaHR0cHM6Ly9tZWRlaW50ZWdyYS5hcHAvcm9sZXMiOlsiYWhsbF9hZG1pbiJdLCJyb2xlIjoiYWhsbF9hZG1pbiIsImh0dHBzOi8vbWVkZWludGVncmEuYXBwL3VzZXJfbWV0YWRhdGEiOnsiZnVsbE5hbWUiOiJBSExMIEFwcCIsImVtYWlsSWQiOiJhaGxsQG1lZGVpbnRlZ3JhLmFwcCIsImZhY2lsaXR5TmFtZSI6IlNCUiBOdXJzaW5nIEhvbWUiLCJtb2JpbGVOdW1iZXIiOiI5NTAyNzI0Mjk2IiwiYWRkcmVzcyI6IlJhbmdhcmVkZHkiLCJmYWNpbGl0eUlkIjoibWVkZXhfZmFjaWxpdHl8OGZiNjRiY2MtZTUzZC00MDNlLTlkY2EtYTg0OWE5ZTE5ZDg3IiwiYXBwSWQiOiJCa0Z2QmV4eDA3SHNRZ3VSTnR6SG9Ua1pYb1UxYVBaciJ9LCJpYXQiOjE2NjY3NzQ2MDQsImV4cCI6MTY2Njg2MTAwNH0.auvXw1P0px7sgfdGWg22mrxzbp11-fEkj-egqaiEMP46LI7p48ZpPkmIG-KZWaMBQf2ADuyNA-99kDbXEOIyVA";
  const testPrint = async () => {
    console.log("print button clicked");
    try {
      const browser = await puppeteer.launch({
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-dev-shm-usage",
        ],
      });
      // const browser = await puppeteer.launch();
      const page = await browser.newPage();
      const URL = `https://ahll.play.medeintegra.app/print/estimatePdf?orderId=${orderId}&authToken=${exchangeToken}`;
      await page.setViewport({
        width: 1200,
        height: 800,
        devicescaleFactor: 1,
      });
      await page.goto(URL, { waitUntil: "networkkidle2" });
      await sleep_for(page, 1000, 2000);
    } catch (e) {
      console.log(e);
    }
  };
  return (
    <div>
      <button
        onClick={testPrint}
        class="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
      >
        print button
      </button>
    </div>
  );
};
export default PrintPage;
