import { useState } from "react";
import abhaMileStoneService from "../../services/Abha-Services/abha-Milestone1";

export default function AbhaProfileTab({
    profile, xToken
}: any) {
    const [abhaCardUrl, setAbhaCardUrl] = useState("");
    const downloadCard =
        async () => {
            try {
                const response = await abhaMileStoneService.downloadAbhaCard(xToken);

                const pdfBlob = new Blob([response.data], {
                    type: "application/pdf",
                });

                const pdfUrl = URL.createObjectURL(pdfBlob);
                setAbhaCardUrl(pdfUrl);

            } catch (error: any) {
                console.log(error, "errorerror");

                const message =
                    error?.response?.data?.details?.error?.message ||
                    error?.response?.data?.error ||
                    error?.message ||
                    "Error while downloading";

                const abhaCode = error?.response?.data?.details?.code || error?.response?.data?.code || "UNKNOWN_ERROR_CODE";
                alert(message);
            }
        }

    return (
        <div>

            <p>
                ABHA Number:
                {profile?.abhaNumber | profile?.ABHANumber}
            </p>

            <p>
                Address:
                {
                    profile?.preferredAbhaAddress
                }
            </p>

            <button
                onClick={
                    downloadCard
                }
            >
                Download ABHA Card
            </button>

        </div>
    );
}