import { corporateDeposit, corporateDepositHistory } from "../../schemaFiles/corporateSettlement";

export default function CorporateWallet() {

    return <>
        <div className="py-2 flex flex-col items-start">
            {/* Corporate name input */}
            <div className="flex flex-row items-center gap-2 w-full mb-4">
                <label
                    htmlFor="txtCorporateName"
                    className="w-40 text-sm font-medium text-gray-700"
                >
                    Corporate Name :
                </label>

                <input
                    type="text"
                    id="txtCorporateName"
                    name="txtCorporateName"
                    className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 w-[750px]"
                    placeholder="Enter corporate name"
                />
            </div>

            {/* ✅ Corporate Info Section (sticky while scrolling) */}
            <div className="sticky top-4 bg-white rounded-lg shadow-sm p-4 w-[750px]">
                <div className="flex flex-col gap-2 text-sm text-gray-800">
                    <div className="flex justify-between">
                        <span className="font-semibold">Corporate Name :</span>
                        <span>ABC Health Services Pvt Ltd</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="font-semibold">Corporate ID :</span>
                        <span>CRP12345</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="font-semibold">Contact No :</span>
                        <span>+91 9876543210</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="font-semibold">Address :</span>
                        <span>123 MG Road, Bengaluru</span>
                    </div>
                </div>
            </div>
        </div>

    </>
}
