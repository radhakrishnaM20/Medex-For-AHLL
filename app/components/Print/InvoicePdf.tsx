import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import { useAppSelector } from "../../redux/hooks";
import { saveAs } from "file-saver";
import ahllbillingService from "../../services/ahllbilling.service";
import { dateNew } from "../Billing/ReUsableFunctions";
import Loader from "../Billing/Loader";
import iamService from "../../services/iam.service";
import { PREFERENCE_TYPES } from "../../constants";
import { Markup } from 'interweave';

const Invoicepdf = ({ download, setDownload, open, setOpen }: any) => {
  const [loading, setLoading] = useState(false);
  const { orderId, paymentId, authToken, facilityId }: any = useRouter().query;
  const loggedInUser: any = useAppSelector(
    (state: any) => state.loggedInUserInfo
  );

  const exchangeToken = localStorage.getItem("exchangeToken");
  const [invoiceData, setInvoiceData] = useState<any>();
  const [payment, setPayment] = useState<any>();
  const [headerPref, setHeadePref] = useState<any>();
  const [footerContentPref, setFooterContentPref] = useState<any>();

  let localTotalPaidAmount = 0;

  useEffect(() => {
    const data = ahllbillingService
      .getOrderByOrderIdwithToken(orderId, facilityId, authToken)
      .then((response: any) => {
        console.log(response?.data?.order, "invoice data1");
        setInvoiceData({ ...response?.data?.order });
      })
      .catch((err) => {
        console.log(err);
      });

    iamService
      .getPreferenceByPreferenceType(PREFERENCE_TYPES.HEADER_LOGO, authToken)
      .then((headerLogoPref: any) => {
        console.log("headerlogores", headerLogoPref);
        setHeadePref(headerLogoPref);
      })
      .catch((err) => {
        console.log(err);
      });

    iamService
    .getPreferenceByPreferenceType(PREFERENCE_TYPES.FOOTER_CONTENT, authToken)
    .then((footerContentPref: any) => {
      console.log("footerContentPref", footerContentPref);
      setFooterContentPref(footerContentPref);
    })
    .catch((err) => {
      console.log(err);
    });
    //{printInvoicePdf === true ? window.print() : null}
    {
      download === true ? sendWindowUrl() : null;
    }
  }, [download, open]);

  const sendWindowUrl = async () => {
    setLoading(true);

    let windowUrl = `${process.env.NEXT_PUBLIC_AUTH0_ORIGIN}/print/invoicePdf?orderId=${orderId}&authToken=${exchangeToken}`;

    let billing = ahllbillingService
      .sendWindowurl(windowUrl)
      .then((response: any) => {
        console.log(response, "this is the response");

        const paymentlist = invoiceData?.payments;
        // ?.find(
        //   (paymentlist: any) => paymentlist?.paymentId === paymentId
        // );

        saveAs(
          response.data,
          `${invoiceData?.customerInfo?.fullName}_invoice.pdf`
        );
        if (response?.status === 201) {
          window.close();
          setLoading(false);
        }
        setPayment({ ...response?.data?.order, paymentlist });

        console.log(
          response?.data?.order,
          paymentlist,
          "response?.data?.order"
        );
      })
      .catch((err) => console.log(err.message));
    //setOpen(false)
  };

  let date, month, year;

  date = new Date().getDate();
  month = new Date().getMonth() + 1;
  year = new Date().getFullYear();

  var a = [
    "",
    "one ",
    "two ",
    "three ",
    "four ",
    "five ",
    "six ",
    "seven ",
    "eight ",
    "nine ",
    "ten ",
    "eleven ",
    "twelve ",
    "thirteen ",
    "fourteen ",
    "fifteen ",
    "sixteen ",
    "seventeen ",
    "eighteen ",
    "nineteen ",
  ];
  var b = [
    "",
    "",
    "twenty",
    "thirty",
    "forty",
    "fifty",
    "sixty",
    "seventy",
    "eighty",
    "ninety",
  ];

  function inWords(num: any) {
    if ((num = num?.toString())?.length > 9) return "overflow";
    let n: any = ("000000000" + num)
      .substr(-9)
      .match(/^(\d{2})(\d{2})(\d{2})(\d{1})(\d{2})$/);
    if (!n) return;
    var str = "";
    str +=
      n[1] != 0
        ? (a[Number(n[1])] || b[n[1][0]] + " " + a[n[1][1]]) + "crore "
        : "";
    str +=
      n[2] != 0
        ? (a[Number(n[2])] || b[n[2][0]] + " " + a[n[2][1]]) + "lakh "
        : "";
    str +=
      n[3] != 0
        ? (a[Number(n[3])] || b[n[3][0]] + " " + a[n[3][1]]) + "thousand "
        : "";
    str +=
      n[4] != 0
        ? (a[Number(n[4])] || b[n[4][0]] + " " + a[n[4][1]]) + "hundred "
        : "";
    str +=
      n[5] != 0
        ? (str != "" ? "and " : "") +
          (a[Number(n[5])] || b[n[5][0]] + " " + a[n[5][1]]) +
          "only "
        : "";
    return str;
  }

  if (invoiceData?.payments) {
    localTotalPaidAmount = invoiceData?.payments?.reduce(
      (accumulator: any, item: any) => {
        console.log(
          Number(accumulator) + Number(item?.paymentAmount / 100),
          "accumulator"
        );
        return Number(accumulator) + Number(item?.paymentAmount / 100);
      },
      0
    );
  }

  console.log(localTotalPaidAmount, "tempTotalPaidAmount");

  return (
    <>
      <div className="m-2 pl-3 bg-white">
        {/* <div className="flex justify-end">
          <img className="w-38 h-32 mr-6" src="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAkGBxIQEBUPEA8VFRUVGBUYFRUVFRUVFhkYFxgXFxgVFhsYHSghGBolGxcVIj0hJiorLi4uGB8zODMsNygtLisBCgoKDg0OGhAQGi0fICUtLS0tLS0tLS0tKy0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLS0tLf/AABEIAOEA4QMBIgACEQEDEQH/xAAbAAEAAgMBAQAAAAAAAAAAAAAABQYBAwQHAv/EAEQQAAEDAgMFBAYGCAUFAQAAAAEAAgMEEQUSIQYTMUFRIjJhcQcUcoGhsRU1QlKRsiMzNHN0krPRJFNig/AWJjaCwSX/xAAaAQEBAQEBAQEAAAAAAAAAAAAAAQIDBAUG/8QALhEAAgICAQIFAgYDAQEAAAAAAAECEQMhMRJBBBNRYYFx0QUikaHB8DJiseEz/9oADAMBAAIRAxEAPwD3FERAEREAREQBERAEREAREQBERAEREAREQBERAEREAREQBERAEREAREQBERAEREARappmsGZ7g0dSQB8Vo+k4f86P+dv90I5Jcs3z3ym3GxsuSgxFsgFzZ3MHTXwW+GsjecrJGuPQOBPwURiL4mvLZIiOYcw2JXi8XknhqaaS4adr9+x3wRjkuP8Awn1lV+GYA/oJz7EnA+AUvRT7xua1jwcOhHELeDxUcuuH9U1+qJkxOGzpREXqOQREQBERAEREAREQBERAEREAREQBERAEREAREQBERAVD0ofV59uP5rz9+x1QKUVO7dfNYx5NQzKXby9+GlrW5r0H0n/V59uP5rzN+PzmmFLnOUPz5szsx7JblJv3deC+h4breP8AL67PhfiHlee/MT/x1Xrs4aGrfBI2WJxa9uoI+R6het7O43DicWV4yzMHaaDr7TeoXkdJTPle2KNuZzjYAf8AOCv2yBbTVkVLEM2YPM01tHua09iM/caefMhXxuLHkhUlf29zn+GZsmPJp1G/3LTUYCQLsffwIsfxUlhLCGZncXWPjwAuVV/SXQnciqjlexzCGkNc4BwJ8DxC4fRfSulL6mSZ7spytaXOIFxq7U8eS+Ph/DMOK82N17e593J+I5JZVglG+964PRVlYWV3OgREQBERAEREAREQBERAEREAREQBERAEREAREQBERAVH0n/V59uP5ryKKNz3BrWkuJsAOJJ5Be3bVzUYhDK5wEbnCw7Vy4a/Z1VTxaCjgoX12HgZrhgk7V25nBrrB3B1jx8V7vDZemPTXL+D43j/AA/mZHPqWltd9FZqpG0UZp4nA1DxaaQfYB4wsPXq73KU9GWGvfUes5gI4Q4G9+LmnQdLaFduxexAlZ6xWNNnDsRkkGx+27nr0XHtbjEMDHYfQANZc75wN8x4FgPTkfwXRy67xx2+7PPHG8SjnyaS4j39vuzZtjtm2dzqeNjZIBoSSRmcD3mkcvmp30WztdDMGRhgDxoHOde4/wBSq0WzrqegdXTMGc5d2x40DSe84dSrV6L5s8ErsjGnOB2G5Rw56rnlUFiahwmdvDSyy8TGWTlpuvYu6ysKJptoaaSc0rJbytLgW5XaFve1ItovEk3wfZlKMat8kuiiKLaGmmmNPFLmkbe7crh3eOpFlLXRprkRkpK4uzKLCKGjKIiAIiIAiIgCIiAIiIAiIgCIiAIiIAiLkxOsbBC+Z3BjS78AnJG0lbPNdupXVuIx0cZ7nYHQOdq4+4Bo9yxsBkM0uHVAu0uD2tPDPEeHjcWP/ooXZzaBlPVuq52Oe45iACBZzjqdfC4XzVY8w4gK6FpYM7XFpI48HcORF19Py5dLx9q59z84s8PM89vbltf68HpO2G0EdI1sMjJLStIzMcGloGhseSogq8NglEkVLLK1jh2nP7BPkRrr1Up6VZQ80zwdHMcQfA2KvtBQxeqsgyNMZjALbaEFut/NeeLjjxp7370fQnCefPONr8tVavlHJQ4hS4nTOuLs4PY7QtPHXp1uqtTbX0dCPVqKnfKAdXj7R5u6nzVXwOd0UVcyNxy7q1/DeBt/e0lXX0UU7BSvkAGdzyCedgBYeS1PHHGne1rXwYx+InnlFKoyp26vh1oktm9soK127sY5OTXc+uU8/JVPZj69l9uo+ZXzttGIcWifELOduXOtpdxeWk+ZAsvrZf68l9uo+ZVjBKMnHhx/kxPLOWWEJ7cZ1fF6GxH1vL/u/NT+MekGCGQwxRumcDYlujbjiB1VPwyVzKuse3iI57Kf9EVOzLPLYF+Zrb8w219PM3/BXLCO5yV0kTw2SesUHVuTur4fYmtn9uIKqQQua6KQ6NDuBPQHkfAq1ry30oRtjrIZWCz3NBNuJLXdk+f9l6bTOJY0niWgnzIXmywikpR79j6Hhss5Snjm7ce/rZuREXE9YREQBERAEREAREQBERAEREAREQGFWtucOqKqnEFMG9pwL8zsvZGoA8zZWRxtqVU59pp6mR0OGQNkDTZ9RISIWno22rz5LUG07RiePzIuL4Z2bIYAKWlbHKxpkJLnmwOp5A+AAHuXJtzs0auFgp2MEjH35NBaQQ4X88p9yfRuLd76Rhv931cZPK/eWaXH6mnlZBiNO1okIayohuYi46BrgdWE/gtqcuvqT2YfhYPF5Xaq9yjbX0k0MFLDUAZ2B7RY5hluLa+SnX0GLMgFPBK18TmjK/QSBpHdudRxtfitXpdP6SDyd8wvRMN/Ux+wz8oXeeVrHF0t32Pn4vDKWbJG2qSWnvgq+ymxzaeCRk9nOmbleBwDdeyPHW91DU+z2JYe9wontkjdyNvcSDwPiCvSkXFZ5W2936nsfg8dRUbXTw1yUDAdkah9V67iDw54OYNGuo4X5ADoFswXZmoixSSre1u7c6Ygh1zZ5OXSyvaI80nf0r4C8HjVezv6v3PP8C2YmgrZaioDBC4SgnOODzz6Lkds3WYfK+WglYYn2uHkAWv2Q6+htfQ35q0+kH6sqf3ZXNtr9VHyg/PGr5sm999BeBx0krTtu72r5IbD9k6qpqRVYi9pDbEMFje2obpo1q9DC+KfuN8h8lsXOeRz5OmHDHEnXflvlhERYOwREQBERAEREAREQBERAEREAREQFS24qXvMGHROLXVTiHuHFsTbF5Hibge9WLDqGOnibDE0NYwWaB/ziq5ivZxqkc7g6CdrfaBBPvsQraFXwjT4QstcsYcLOAI0NiL8NQtqwoZOOrbCXNEojLjfKH2vYam1+g1WMPxKCa7YJmPyaODHA5egNuCq+2NGJ8Rw+F18rt/nANrtDMxb5G1j4Eru2rm9SprUkbGSzvjgjytAs55yh2nQX+C1RelarlkxXY1TQG01RGw9HPAK2xYhC6PetlYWDi4OGUeZ5KLwfZWmp2WMYlkP6yWQBz3nmSTy8FWvSFs42GkmqaMbq7bTRt0jkYSLkt4BwNtQlK6Kkm6PQgb6hcFdjdNAcs1RGw9HPAKiNosRkgoYmwG0026ijJ+yXgDN7hcrowfZamp2WMYkkP6yWQB73u5kk8vDgFK9SUu5zbbVccuF1D4nte3IdWkEfBfO231UfKD88ahvSBs62CllqaP9FcWnjbpHIwnU5eAcONx/a0ztt9VO8oPzxrS7G12+pZqfuN8h8lxVmOUsLsstTGx3RzwConbDFHwU0UULg2WoeyFjjwZmF3P9wH4kL7wrA6GnZlG6e49+SQtc955lxJ+CzXcylqyfpqhkjc8b2uaeBaQR8FuVCr2RYbVQ1NI9ogmkbFUQtcCwF5s2Vov2SDxt/wDVfEaI1RlERQgREQBERAEREAREQBERAEREBX9rsJfURNkgIE8DhJCTwJHFh8HC4X3s5tFHWMI/VzM0lhfo9juenNvQhTip21P0W6X/ABFQ2Kob9uN5bK3pmLOA9paW9GltUXG6jsTxiGnLGyO7UjmsYwaucXG2g6DiSoGmwGaVgdFjU7ond0t3TrjwcGqTwjZenpn70B0kp4yyuL3+4nu+5TQpHFjv1th/lU/0isekJrm08VS1pPq08MzwOORju18FMVmEskqYKoucHQbzKBax3jS039y75Ggggi4OhB4EHkl8C+D4pqhkrGyRuDmuALXDgQeaq/pOxJkOHSsce1KMjBzN9SfIALa3ZIxE+qVk1OwkndNyvjBP3Q4dnyGi56nZmlN4aqpklnqWuY2SQgvsO04RgDKzh0VVJhUmZ2ta5tHTVIBIp3wSPA1OQABxHkCSrVTTtkY2Rjg5rgC0jUEHUFGQNEYjIu0NDbHW4tbVVxuyRhJ9TrJqdhJO6GV8YJ45Q4Xb5XspyLtGn0nYkyGgkjcRnm7DG8zfifIC627bfVR/2PzsWvENl6ZkE0tZUSPLmEPqJCC5jOJyACzR5BTeI4XHVU3q7nHI4Ms5tr2aWuHEeAVtKi2lX1K36QaZphpKiSMPhhlYZmkXG7e3KXEdAcv4qVi2Rw17Q5tFAWkXBDBYg8wpySBrmbtwDmkZSDqCLWsVU/oFtPK2npcSmg3gc5kGkjbN1dkzDsgdLonoJ6q6N1XguF08sMTqSISSutGGx3Nxrc24AW48ArYoTBdnY4Hmdz3zTOFjNKQXW6Nto0eSm1GZZlERQgREQBERAEREAREQBERAEREBoqy4RvLO9ldl87G3xVY9H9JC6hZJka6R5eZnOAc4yZjnDiddDy6WVqe8NBJIAGpJ0AHUrzCqxV0M00+Huc2jlc0Tzll445ScrpYRzFrXPC/ktLejcVeiybKRiKur4IRaBpgcGjutle1xka3pwbcctFblG4DhsVNCGQnMHdtzybue53F7jzJUi42F+ijMt7IDaHHzC9lLTR76pk1bHezWt5ySn7LR8Vys2cqZe1V4jLmP2ILRRjwH2j53WNho96J69+r55XgHpHGS1jR4aX96tacaK9aKs7ZmeLtUuIztcODZiJWHwdfX8CuWeWZ1Xh5qWNZLecODDdps0gOaehGquiqm007Y66ikkcGtbvy5x0AAZxKqZU2y1LmxCrbBE+ZwJDGlxDRc2HQKAdttCBvDT1Qi/wA4wPEdvvX+74qwetMMW+DszMucEagttmuOuilGKa5KztDibKvBZ6mNrg18LyA4WdoSNfwVnoP1UfsN+QVc2qrWT4NPPFfJJAXNuLGxGmnJTbKtkNM2WV4YxrGlznGwAsFXwafHyd6q+K/W9F+6qPkE/wCtIiM7aWrdH/mtp3lpH3hzI8VyOxGKpxKhmgeHsdFUWI6gag9COiJMqTRc0UHiG09PA98Ts5kYWARsYXPeXgkCMDVxsD5L4l2rgjibJKyWNzyWshdGd84j7rBqR4qUzNMsCKst2yga4CeGopw42D54nMZfoXcB71L4jicdO1jpCbPe1jSNdXmwv4eKlCmd61TSBjS9xsGgknwGpVdftlDqY4KmWNpIMsUD3R6aEtd9oDqFJZ4cQpbxyZopRbM3QkXs5pvw4EEK0Ka5OTZB80kL6mZzjv3ukjYeDI+DAOlwM3vVgWh72RMJJDWMGpOgDQP7Ku/9cU9t4YqgQk235heIvazfd8U5G3wWlFqikD2hzSCCLgjUEHgQtqhAiIgCIiAIiICo7TXqq2DDXEiJzHTTAG2drTZsZ/0k3J8grKaSMx7nI3d5cuSwy5bWy26WUHtNh829irqVodLCHNdGTbeRu7zQeTha4961t20htZ1PVNfzj9XkJv0uBY+avKNVaVHFh9b9Ey+pVL/8M4OdSyu4Ntq6Bx8OXgpXZqomqGS1MpIjmP6CMgAtjAsHHnd3HXwUVWYVUYrpVNNNTN1jiuDK99uy+Q/ZA+6Pf4Suy9XPZ1LVMIlgsBJlIZKzg17TwvbiFXx7llx7nP6O32pHQHvQyyxuHSziR+IIPvVpVRxahmpKk4hSMMjZABVQDi63CWP/AFjpzCkcP2ro5x2ahrXc2SHdvaehDrWKPe0SW9onVTdsKJs9fh8bxdueRxB4HK3MAeouApbENqqKAdupYTyaw53E9AG3uVEVFaZ6zD5TE+PMZ7MeLOtlNiRyuNbIrLFNbLfLGHAtcLgggjqDxCp+xhP0Q9t9Gettb4APksPcroqXsaf/AMmX2qz+pIi4/Qi4fwc8n/jQ/hG/lC34jGKmsoaN+sTITUPbye5uVsYPUA3NvFc8h/7aH8IPyhdeNB1PJSYi1heyOMxThou4RvDSHgcw1w+Kv/pr7suICo9RhjIccgljFhLFM5wHDOG2LrdSLfgrJDtBSPj3raqLLa987R8CbqqRYmanGaaVjSId1O2Jx0z2HaeB929gDzsojMU9nfhNG12NVcxFyyKFrfDPfNb+UKPwnG2CrqqmSmqJX710THRwukayOM5crSOFyCT5qawX60rvZp/k5cmH1jcOq54Kg5IqiQywSHRhc/V8ZPAOzXPvVNfY6KraSKVjopKCscxwIc00zyCCqrUU8kmEw00zJGgVbIWbwFr9zvAGXB17pt7lesT2lpadmd07XE91kbg97zya0N4kqG2inlkpKOSeMRyOqacuYDfLeQWF+tre9ExF12LdBEGNDGgANAAAFgABYAeCrGxbAyevibo1tUSByGdjCbdOCtaq+yX7XiP8Q3+m1ZXDMLhkrtHhxqqSanabGRjmgnhcjS/goag2kgDG0ddGaeTLuyyVv6J+liGP7rgQpzG8UbSwmd7HOa0gOyC5aCbFx8AuLEMVoJadzppoHxObqHOa4EW6HW6FXBMQxta0NYAGgANDQAAOVrcluVc2Dje2gjD8w1fkDr5hGXHdg317tlYlCNUzKIiECIiAIiIDCWWUQGEssogMLgrcGpp/11NFJ4vja4/EKQWEBH0OC00GsNLFGerI2tP4gL7qZoWyxtky7x2bdXF3aDXKeWi7lW8e/b6Lzl/IVqKtmMs3FX7r9yxrTFTsY3I1jWtN7tAAGvHQddVuRZNnBRPgmiLIwx0bSYy0NGQZeLbWtou3KLWtpwsq7sJ+pm/iJvmFZFqSptGMcnKCbIp+zlGX700UBfxzGJl79b24ru9WZma7I3M0ENNhdoPEA8gt6XWTZqZA0OLwxoc62ZwAubcLnmsVNMyVpZIxr2ni1wDgfMFbkugI6iwKlgdmhpYY3feZGxp/EBdk0DX2D2h1iCLgGxHAi/PxW1RmPQVMkOWklbHJcdpwuLcxwKq2+SSk0m+STWqKBrS5zWNBcbuIABceF3W4lRGP10sJpmscBvJmsfoNRlcTa/DUBTiNUrIpW2vQwRfQqLZs7RtfvW0cAfxzCJl79b24qVRQ1ZXKLF5pY43tEbc0r4yCHHul9iNRyZw8VtpMae98cZY27pJGv1OjQHljh4nL8CtWxjAaY3ANppyPA7x4uPxKnW0zAbhjQethfn/c/iV0nSbVHnxqUoqVm5ZRFzPQEREAREQBERAEREAREQBVLawy+t0e4DDJeTLvLhvdN75dVbVW8e/b6Lzl/IV0xv8AN8M4eIVw+V/0Z8V+5R/zS/2TPiv3KP8Amm/srGiz1+yL5X+z/vwVLYuoEVHNLMQ3LNK55F7C1r2uttM6urBvWyiliPcbuxJK5vJzi42bfoFBi/0ZUdPWjn9jeszX8LXXoMZGUW4WFvJdJum36s44U5JRb0kvnbKzPV1dFZ9RI2eC4D5Gs3ckd9A4gEhzevAr7q6yoqap1NTTNhZGxj3yZQ9zt5fKGA6AWB1UxjBYKeXeWyZH5r8LWN1XsMwR76annjmMNQImtLrZmubbRsjT3giaat/34LOMk+mNtc87/UlsHZVskfHUPbLGACyUBrHX5sc0fNQuFYrWVm8iicyPdySNfO5mawDiGMYwEBxsNSSpPD8WnZO2kq42h7w4xSMJLH5Rcgg6tdbW3gVq2Hc3cygcRPNm6942+CcJtpdh/lKMVJ1u/Xtr+7Pmpp8QpxvWVLakDV0T42xlwHHI5p0PhZbMTx29C2rpjbOY7XAJF3BrmkdRqPcrGF54fq2UjumscWdMu+FreHFIVKrXdEy3jTUW9p97qju2yp6gzUzm1LWtdMwRtMQJY7I67ic3aHHTTiu6prqljmUUcjJqlwL3ylmSOOO5AcWAm55AX1tdfe1feo/37fyOWMG+sq7N3rU+X2Mh4eF7on+Re33I41kdN7a7v0f2+DL8OxBgzsxBsjhrkfA1rHeF2m7fPVfGzWOS1VRURyNyCIRDIQLtec+cX+0LtFlZ1WcDLfpKuy/dp7+dpLqJ3F2jcoOE4dLdN7Vt9n6tm3Yj9lP76f8AqOViVe2K/ZT++n/qOVhWcn+bOuD/AOcfoERFg6hERAEREAREQBERAEREAUJimHySVVNM22WIvz3Nj2mkCw5qbRVOjMoqSpmEKyihor+AYO6OCaCoa0iSSV1gbgsfa1/Fc8ENbRjdRMbVQjuXeI5Wjk0l2jgOvFWhFvre7OPkqlTaruViWhqq0htU1sMAILomOzvktqGvcNA2/IcVsqG1tPI50TG1ETrFsZeI3x2FsrSdC34qxonX7a9B5K5t369/t+xW6WiqJ6mOqqWMibCHbqJrs7szxlLnuGnC+g6qG2doqhjX1VIWkulmEkTyQ14DzYtI7rh8VfFXtiv2eT9/P+crSm+l/H8nOWKPWl32773r++nsaaiTEKlpiEDKZrtHSGQSOtzyBvPzW7FcC/wLaSmA7BjtmNtGuBJJ6nUqxIs9b7aOnkpp9TbtV8EJjuHyTGmLLfopmvfc27Ia4adTqF8YxhUhlbVUrmtma3IQ++SRl75XW1FjwPip5FFJo08UXfv/AAVv13EXjIKOOI/5jpg5o8Q1oufJfOzeBSUtRUSOdnErYu2T2nPGfOSOQu4WVmRXr1SVGfJVqUm20Q+zFA+CAxyWuXyO0NxZ73OHwKmERZbt2dIRUYqKCIihoIiIAiIgCIiAIiIAiIgCIiAIiIAiIgCIiAwtUMDWCzGhouTZoAFzxOnNbkQBERAEREAREQBERAEREAREQBERAEREAREQBERAEREAREQBERAEREAREQBERAEREAREQBERAEREAREQH//Z" />
        </div> */}
        <div className=" grid grid-cols-6 gap-4">
          <img
            className="col-start-1 col-end-3 h-32"
            src={headerPref?.preferenceInfo?.leftHeaderLogo}
          />
          <img
            className="w-98 col-end-7 col-span-2 h-36"
            src={headerPref?.preferenceInfo?.rightHeaderLogo}
          />
        </div>
        <div className="border border-gray-900"></div>
        <div className="flex flex-row">
          <div className="flex-col">
            <img
              className="h-20 w-60"
              src="https://media.istockphoto.com/photos/simple-image-of-a-striped-barcode-picture-id173843432?b=1&k=20&m=173843432&s=170667a&w=0&h=482TxKTS3fTxafjm_yqareubSl3SCZ5dEyY-BFoiwuM="
            />
          </div>
          <div className="flex-col ml-60 mt-5">
            <div className="font-black text-xl font-serif">Bill Of Supply</div>
          </div>
        </div>
        <div className="pt-4">
          <div className="grid grid-cols-4 gap-4 mt-2 mb-2">
            <div className="font-semibold text-s font-serif">Name</div>
            <div className="text-s font-serif">
              : {invoiceData?.customerInfo?.fullName}
            </div>
            <div className="font-serif font-semibold text-s">Email</div>
            <div className="text-s font-serif">
              : {invoiceData?.customerInfo?.email}
            </div>
          </div>
          <div className="grid grid-cols-4 gap-4 mt-2 mb-2">
            <div className="font-semibold text-s font-serif">Age/Gender</div>
            <div className="text-s font-serif">
              : {invoiceData?.customerInfo?.age} /{" "}
              {invoiceData?.customerInfo?.gender}{" "}
            </div>
            <div className="font-semibold text-s font-serif">Date</div>
            <div className="text-s font-serif">
              : {date + "/" + month + "/" + year}
            </div>
          </div>
          <div className="grid grid-cols-4 gap-4 mt-2 mb-2">
            <div className="font-semibold text-s font-serif">Contact No</div>
            <div className="text-s font-serif">
              : {invoiceData?.customerInfo?.phone}
            </div>
            <div className="font-semibold text-s font-serif">Referred by</div>
            <div className="text-s font-serif">
              :{" "}
              {invoiceData?.referralInfo?.referrerType == "Doctor"
                ? invoiceData?.referralInfo?.referrerName
                : "--"}
            </div>
          </div>
          <div className="grid grid-cols-4 gap-4 mt-1 mb-1">
            <div className="font-semibold text-s font-serif">Address</div>
            <div className="text-s font-serif">
              : {invoiceData?.customerInfo?.address}
            </div>
            <div className="font-semibold text-s font-serif">Center</div>
            <div className="text-s font-serif">
              : {invoiceData?.facilityInfo?.facilityName}
            </div>
          </div>
          <div className="grid grid-cols-4 gap-4 mt-1 mb-1 pb-4">
            <div className="font-semibold text-s font-serif">UHID</div>
            <div className="text-s font-serif">
              : {invoiceData?.customerInfo?.medexUid}{" "}
            </div>
            <div className="font-semibold text-s font-serif">Referral Type</div>
            <div className="text-s font-serif">
              :{" "}
              {invoiceData?.referralInfo?.referrerType == "Doctor"
                ? invoiceData?.referralInfo?.referrerType
                : "--"}
            </div>
          </div>
          <div>
            <table className="w-full">
              <thead className="p-4 border-t-2 border-b-2 border-gray-800">
                <tr>
                  <th className="font-serif font-semibold text-xs pt-1 pb-1 text-xs">
                    S.NO
                  </th>
                  <th className="pl-5 font-semibold text-s font-serif">
                    Item Details
                  </th>
                  <th className="pl-5 font-semibold text-s font-serif">
                    Unit Price
                  </th>
                  <th className="pl-5 font-semibold text-s font-serif">
                    Quantity
                  </th>
                  <th className="pl-5 font-semibold text-s font-serif">
                    Gross Value
                  </th>
                  <th className="pl-5 font-semibold text-s font-serif">
                    Tax Amount
                  </th>
                  <th className="pl-5 font-semibold text-s font-serif">
                    CGST Rate
                  </th>
                  <th className="pl-5 font-semibold text-s font-serif">
                    CGST Amt
                  </th>
                  <th className="pl-5 font-semibold text-s font-serif">
                    SGST Rate
                  </th>
                  <th className="pl-5 font-semibold text-s font-serif">
                    SGST Amt
                  </th>
                  <th className="pl-5 font-semibold text-s font-serif">
                    GIST Rate
                  </th>
                  <th className="pl-5 font-semibold text-s font-serif">
                    GIST Amt
                  </th>
                  <th className="pl-5 font-semibold text-s font-serif">
                    Net Value
                  </th>
                </tr>
              </thead>
              <tbody>
                {invoiceData?.lineItems?.map((item: any, index: number) => (
                  <tr key={index}>
                    <td className="pt-3 text-s font-serif">{index + 1}</td>
                    <td className="pl-5 pt-3 text-s font-serif">
                      {item?.itemName}
                    </td>
                    <td className="pl-5 text-s font-serif">
                      {" "}
                      {item?.unitPrice}
                    </td>
                    <td className="pl-5 text-s font-serif">{item?.quantity}</td>
                    <td className="pl-5 text-s font-serif">
                      {item?.unitPrice * item?.quantity}
                    </td>
                    <td className="pl-5 text-s font-serif">
                      {" "}
                      {item?.taxAmount}
                    </td>
                    {item?.taxGroup?.taxes[0].taxPercentage ? (
                      <td className="pl-5 text-s font-serif">
                        {(item?.taxGroup?.taxes[0].taxPercentage)}%
                      </td>
                    ) : null}
                     {item?.taxGroup?.taxes[0].taxPercentage ? (
                      <td className="pl-5 text-s font-serif">
                        {(item?.taxGroup?.taxes[0].taxPercentage / 100) *
                          item?.unitPrice *
                          item?.quantity}
                      </td>
                    ) : null}
                     {item?.taxGroup?.taxes[1].taxPercentage ? (
                      <td className="pl-5 text-s font-serif">
                        {" "}
                        {(item?.taxGroup?.taxes[1].taxPercentage)}%
                      </td>
                    ) : null}
                    {item?.taxGroup?.taxes[1].taxPercentage ? (
                      <td className="pl-5 text-s font-serif">
                        {" "}
                        {Math.round((item?.taxGroup?.taxes[1].taxPercentage / 100) *
                          item?.unitPrice *
                          item?.quantity) }
                      </td>
                    ) : null}
                    {item?.taxGroup?.taxes[2].taxPercentage ? (
                      <td className="pl-5 text-s font-serif">
                        {" "}
                        {(item?.taxGroup?.taxes[2].taxPercentage)}%
                      </td>
                    ) : null}
                    {item?.taxGroup?.taxes[2].taxPercentage ? (
                      <td className="pl-5 text-s font-serif">
                        {" "}
                        {(item?.taxGroup?.taxes[2].taxPercentage / 100) *
                          item?.unitPrice *
                          item?.quantity}
                      </td>
                    ) : null}
                    <td className="pl-5 text-s font-serif">{item?.netValue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-between mt-10">
            <div>
              <div className="flex">
                <div className="border-t-2 pt-2 font-semibold text-s font-serif border-b-2 lg:pr-16 sm: pr-10 border-gray-800">
                  Payments
                </div>
                <div className="border-t-2 pt-2 font-semibold text-s font-serif border-b-2 ml-3 lg:pr-28 sm:pr-20 border-gray-800">
                  Receipt No
                </div>
                <div className="border-t-2 pt-2 font-semibold text-s font-serif border-b-2 ml-3 lg:pr-20 sm: pr-16 border-gray-800">
                  Mode
                </div>
                <div className="border-t-2 pt-2 font-semibold text-s font-serif border-b-2 ml-3 lg:pr-20 sm: pr-10 border-gray-800">
                  Amount Paid
                </div>
              </div>
              {invoiceData?.payments?.map((data: any) => (
                <div className="flex mt-2">
                  <div className=" lg:w-28 sm:w-20 text-s font-serif text-left">
                    {dateNew(data?.paymentDate)}
                  </div>
                  <div className=" lg:w-44 sm:w-32 text-s font-serif text-right">
                    {data?.gatewayReferenceNo ? data?.gatewayReferenceNo : "--"}
                  </div>
                  <div className=" lg:w-28 sm:w-20 text-s font-serif text-right">
                    {data?.paymentMethod}
                  </div>
                  <div className="ml-28 text-s font-serif text-right">
                    {data?.paymentAmount / 100}
                  </div>
                </div>
              ))}
            </div>
            <div className="lg:mr-10">
              <div className="flex m-2">
                <div className="text-s font-serif font-bold text-gray-800 font-serif">
                  Total Amount:
                </div>
                <div className="text-s font-serif text-gray-600 ml-10">
                  {invoiceData?.totalAmount ? invoiceData?.totalAmount : "--"}
                </div>
              </div>
              <div className="flex m-2">
                <div className="text-s font-serif font-bold text-gray-800 font-serif">
                  Amount Paid:
                </div>
                <div className="text-s font-serif text-gray-600 ml-10">
                  {invoiceData?.amountPaid}
                </div>
              </div>
              <div className="flex m-2">
                <div className="text-s font-serif font-bold text-gray-800 font-serif">
                  Bill Amount :
                </div>
                <div className="text-s font-serif text-gray-600 ml-10">
                  {invoiceData?.totalAmount}
                </div>
              </div>
              <div className="flex m-2">
                <div className="text-s font-serif font-bold text-gray-800 font-serif">
                  Total Discount :
                </div>
                <div className="text-s font-serif text-gray-600 ml-10">
                  {invoiceData?.totalAmount - localTotalPaidAmount}
                </div>
              </div>
              <div className="flex m-2">
                <div className="text-s font-serif font-bold text-gray-800 font-serif">
                  Patient Payment :
                </div>
                <div className="text-s font-serif text-gray-600 ml-10">
                  {localTotalPaidAmount}
                </div>
              </div>
            </div>
          </div>
          <div className="flex justify-between mt-6">
            <div>
              <span className="font-semibold text-s font-serif text-gray-800 font-serif">
                Amount in Rupees:
              </span>
              <span className="pl-3 text-s font-serif">
                {inWords(localTotalPaidAmount)}
              </span>
            </div>
            <div className="mr-4 text-s font-serif">
              <span className="font-semibold text-xs text-gray-800 font-serif">
                Authorized Signature :
              </span>
              (Anjali Singh)
            </div>
          </div>
          {loading ? (
            <div className="mb-8 ml-4">
              <Loader />
            </div>
          ) : null}
        </div>
        <div className="mt-4 border-t-2 border-gray-800 mt-16">
          <div className="font-semibold text-md text-gray-900 font-serif pt-4 text-sm">
           
           {" "}
           
          </div>
          {/* <div className="font-semibold text-md text-gray-900 font-serif pt-4 text-sm">
            Consultation validity is only 7 days from the Date of Bill
            Generation
          </div> */}
          {/* {footerContentPref?.preferenceInfo?.footer} */}
          <Markup className="text-xs px-2" content={footerContentPref?.preferenceInfo?.footer} />
        </div>
      </div>

      {/* <div className="flex justify-between border border-gray-300 mt-4">
        <div className="flex divide-x mt-4 m-4">
          <div className="grid grid-cols-1 my-4 ">
            <p className="text-lg font-extrabold text-gray-800">APOLLO SPECIALTY HOSPITALS PRIVATE LIMITED</p>
            <p className="text-xs text-gray-600">{`Address : 1-1-2A, Kondapur , Hyderabad , 500090 , Telangana`}</p>
            <p className="text-xs text-gray-600">{`Regd.Office : 1-10-162/2 , Kondapur , Hyderabad , 500090, Telangana`}</p>
            <p className="text-xs text-gray-600 mb-1">{`Visit Us:www.apollocradle.com || Write to us :Kondapur@apollocradle.com`}</p>
          </div>
        </div>
        <div className="mt-8 border-l-4 mr-20 border-green-900 mb-4">
          <h1 className="text-lg font-extrabold text-gray-800 ml-20">{`GSTIN:36AADCN1803G1ZU`}</h1>
          <p className="text-xs text-gray-600 ml-20">{`Address:  1-1-2A, Kondapur , Hyderabad , 500090 , Telangana`}</p>
        </div>
      </div> */}
    </>
  );
};

export default Invoicepdf;

