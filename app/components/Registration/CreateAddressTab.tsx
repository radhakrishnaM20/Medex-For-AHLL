import { useEffect, useState } from "react";
import abhaMileStoneService from "../../services/Abha-Services/abha-Milestone1";
import { AbhaStep } from "../../types/abhaIntegration";

export default function CreateAddressTab({
    txnId,
    profile,
    setProfile,
    setStep,
    onAbhaCompleted
}: any) {

    const [suggestions, setSuggestions] = useState([]);

    const [selected, setSelected] = useState("");
    const [customAddress, setCustomAddress] = useState("");

    useEffect(() => {
        loadSuggestions();

    }, []);

    const loadSuggestions =
        async () => {

            const response =
                await abhaMileStoneService.getAbhaAddressSuggestions(
                    txnId
                );

            setSuggestions(
                response?.data?.data?.abhaAddressList || []
            );
        };

    const isValidAbhaAddress = (value: string) => {
        return /^[a-z0-9._-]{4,50}$/.test(value);
    };

    const createAddress = async () => {

        if (
            customAddress &&
            !isValidAbhaAddress(customAddress)
        ) {
            alert(
                "ABHA Address should contain only letters, numbers, '.', '_' or '-'"
            );
            return;
        }
        try {
            const abhaAddress =
                customAddress.trim() || selected;

            if (!abhaAddress) {
                alert(
                    "Please select or enter an ABHA Address"
                );
                return;
            }

            const res =
                await abhaMileStoneService.createAbhaAddress(
                    txnId,
                    abhaAddress
                );

            if (res?.data?.success) {
                alert("ABHA Address created successfully");

                setStep(AbhaStep.PROFILE)

                setProfile((prev: any) => ({
                    ...prev,
                    preferredAbhaAddress: abhaAddress,
                }));
                onAbhaCompleted({
                    abhaNumber: profile?.abhaNumber,
                    preferredAbhaAddress:
                        res?.data?.data?.preferredAbhaAddress,
                    isAbhaVerified: true,
                    abhaMobileNumber: profile?.abhaMobileNumber
                });
            }
        } catch (error: any) {
            alert(
                error?.response?.data?.details?.error
                    ?.message ||
                "Failed to create ABHA Address"
            );
        }
    };

    return (
        <div className="space-y-4">
            <h3 className="font-semibold">
                Select ABHA Address
            </h3>

            {suggestions?.map((item: string) => (
                <label
                    key={item}
                    className="flex items-center gap-2"
                >
                    <input
                        type="radio"
                        checked={selected === item}
                        onChange={() => {
                            setSelected(item);
                            setCustomAddress("");
                        }}
                    />
                    {item}
                </label>
            ))}

            <div className="border-t pt-4">
                <label className="block font-medium mb-2">
                    Or Create Your Own ABHA Address
                </label>

                <input
                    type="text"
                    value={customAddress}
                    maxLength={50}
                    placeholder="e.g. radhakrishna123"
                    className="border rounded p-2 w-full"
                    onChange={(e) =>
                        setCustomAddress(
                            e.target.value
                                .toLowerCase()
                                .replace(/[^a-z0-9._-]/g, "")
                        )
                    }
                />
            </div>

            <button
                type="button"
                className="bg-green-600 text-white px-4 py-2 rounded"
                onClick={createAddress}
            >
                Create Address
            </button>
        </div>
    );
}