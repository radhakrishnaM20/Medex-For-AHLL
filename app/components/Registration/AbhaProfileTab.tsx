import { Modal } from "antd";
import { useState, useEffect } from "react";
import abhaMileStoneService from "../../services/Abha-Services/abha-Milestone1";

export default function AbhaProfileTab({
    profile, xToken
}: any) {
    console.log(profile, xToken, "AbhaProfileTab");
    const [open, setOpen] = useState(false);
    const [objProfile, setObjProfile] = useState<any>({});
    useEffect(() => {
        loadProfileData();

    }, [xToken]);;

    const loadProfileData =
        async () => {

            const response =
                await abhaMileStoneService.getAbhaUserProfile(xToken);
            setObjProfile(response?.data?.data);
        };

    return (
        <div>
            <table cellPadding="5" style={{ borderCollapse: "collapse" }}>
                <tbody>
                    <tr>
                        <td><b>Name</b></td>
                        <td>{objProfile?.name || "--"}</td>

                        <td><b>Gender</b></td>
                        <td>{objProfile?.gender || "--"}</td>
                    </tr>

                    <tr>
                        <td><b>Preferred ABHA Address</b></td>
                        <td>{objProfile?.preferredAbhaAddress || "--"}</td>
                        <td><b>ABHA Number</b></td>
                        <td>{objProfile?.ABHANumber || "--"}</td>
                    </tr>
                    <tr>
                        <td><b>Verification Type</b></td>
                        <td>{objProfile?.verificationType || "--"}</td>
                        <td><b>KYC Verified</b></td>
                        <td>{objProfile?.kycVerified ? "Yes" : "No"}</td>
                    </tr>
                    <tr>

                    </tr>
                    <tr>
                        <td><b>Mobile Verified</b></td>
                        <td>{objProfile?.mobileVerified ? "Yes" : "No"}</td>
                        <td><b>Status</b></td>
                        <td>{objProfile?.status || "--"}</td>
                    </tr>
                    <tr>
                        <td><b>Mobile No</b></td>
                        <td>{objProfile?.mobile ? "Yes" : "No"}</td>
                        <td><b>DOB</b></td>
                        <td>{objProfile?.dayOfBirth + "/" + objProfile?.monthOfBirth + "/" + objProfile?.yearOfBirth}</td>
                    </tr>
                    <tr>
                        <td><b>Verification Status</b></td>
                        <td>{objProfile?.verificationStatus || "--"}</td>
                        <td></td>
                        <td>  <a
                            onClick={() => setOpen(true)}
                            style={{ color: "#1677ff", cursor: "pointer" }}
                        >
                            View Profile
                        </a></td>
                    </tr>
                </tbody>
            </table>

            <Modal
                open={open}
                footer={null}
                onCancel={() => setOpen(false)}
                centered
                width={500}
            >
                <div style={{ textAlign: "center" }}>
                    <img
                        src={`data:image/jpeg;base64,${objProfile?.profilePhoto}`}
                        alt="Profile"
                        style={{ maxWidth: "300px" }}
                    />
                </div>
            </Modal>
        </div>
    );
}