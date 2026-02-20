import React, { useRef, useState } from "react";
import KeyboardBackspaceIcon from "@mui/icons-material/KeyboardBackspace";
import { useNavigate } from "react-router-dom";
import { Formik, Form } from "formik";
import PrimaryButton from "../../../common/PrimaryButton";
import InputField from "../../../common/InputField";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";

const ExpenseManagement = () => {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [file, setFile] = useState(null);

    const handleButtonClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
        }
    };

    const handleSubmit = (values, { resetForm }) => {
        const payload = {
            amount: values.amount,
            booking: values.booking,
            file: file,
        };


        if (!file) {
            console.log("No file selected");
        }

        resetForm();
        setFile(null);
    };

    return (
        <>

            <nav
                className="w-full bg-[#30cbb0] shadow-md flex justify-between items-center fixed top-0 left-0 z-50"
                style={{ height: "70px" }}
            >
                <div className="flex items-center gap-3 h-full ml-4">
                    <KeyboardBackspaceIcon
                        onClick={() => navigate("/profile")}
                        className="text-white cursor-pointer !w-8 !h-8"
                    />
                    <p className="text-xl font-bold text-white mt-3">
                        Expense Management
                    </p>
                </div>
            </nav>


            <div className="flex justify-center mt-25">
                <h3>Submit Expense</h3>
            </div>


            <div className="flex justify-center mt-4 w-full">
                <Formik
                    initialValues={{
                        amount: "",
                        booking: "",
                    }}
                    onSubmit={handleSubmit}
                >
                    <Form className="w-full max-w-[600px] mx-auto space-y-4">

                        <div className="flex justify-between mt-3">
                            <label className="text-gray-700 font-medium">
                                Upload
                            </label>

                            <div>
                                <PrimaryButton
                                    type="button"
                                    variant="icon"
                                    onClick={handleButtonClick}
                                    className="p-3 sm:p-2 md:p-0.5 md:w-8 md:h-8"

                                >
                                    <CloudUploadIcon className="text-sm" />
                                </PrimaryButton>

                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    onChange={handleFileChange}
                                />
                            </div>
                        </div>


                        {file && (
                            <p className="text-sm text-gray-500">
                                Selected file:{" "}
                                <span className="font-medium">{file.name}</span>
                            </p>
                        )}


                        <InputField
                            name="amount"
                            type="number"
                            placeholder="Enter amount"
                            label="Amount"
                        />


                        <InputField
                            as="select"
                            name="booking"
                            label="Select Booking"
                            className="w-full !px-3"
                        >
                            <option value="">Select booking</option>
                            <option value="booking1">Booking 1</option>
                            <option value="booking2">Booking 2</option>
                            <option value="booking3">Booking 3</option>
                        </InputField>

                        <div className="flex justify-center pt-2 w-full">
                            <PrimaryButton type="submit" className="!w-full">
                                Submit Expense
                            </PrimaryButton>
                        </div>
                    </Form>
                </Formik>
            </div>
        </>
    );
};

export default ExpenseManagement;
