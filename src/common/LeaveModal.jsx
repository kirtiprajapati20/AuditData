import React, { useEffect, useRef } from "react";
import axios from "axios";
import { Formik, Form } from "formik";
import CloseIcon from "@mui/icons-material/Close";
import InputField from "./InputField";
import PrimaryButton from "./PrimaryButton";

const LeaveModal = ({
    open,
    onClose,
    onSubmit,
    editLeave,
    clickedDate,
    currentUser,
    loading,
    calculateDuration,
    calculateEndDate,
    toDateTimeLocal,
    isPast,
}) => {
    if (!open) return null;

    const validate = (values) => {
        const errors = {};
        if (values.startDate && values.endDate) {
            if (new Date(values.endDate) < new Date(values.startDate)) {
                errors.endDate = "End date cannot be earlier than start date";
            }
        }
        return errors;
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-3">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/40"
                onClick={onClose}
            />

            {/* Modal */}
            <div className=" relative bg-white w-full max-w-[640px]
  rounded-xl shadow-lg
  p-3 sm:p-4
  max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-lg font-semibold">
                        {editLeave ? "Edit Leave" : "Apply Leave"}
                    </h2>
                    <CloseIcon
                        onClick={onClose}
                        className="cursor-pointer text-gray-500"
                    />
                </div>

                <Formik
                    enableReinitialize
                    initialValues={{
                        employee: editLeave?.employeeName || currentUser?.name || "",
                        leaveType: editLeave?.leaveType || "",
                        startDate: editLeave?.startDate
                            ? toDateTimeLocal(editLeave.startDate)
                            : clickedDate
                                ? toDateTimeLocal(clickedDate)
                                : "",
                        endDate: editLeave?.endDate
                            ? toDateTimeLocal(editLeave.endDate)
                            : "",
                        reason: editLeave?.reason || "",
                        duration: editLeave?.duration || { days: 0, hours: 0, minutes: 0 },
                        document: editLeave?.document ? (Array.isArray(editLeave.document) ? editLeave.document : [editLeave.document]) : [],
                    }}
                    validate={validate}
                    onSubmit={onSubmit}
                >
                    {({ values, setFieldValue }) => {
                        const isUpdatingRef = useRef(false);

                        // Sync End Date to Start Date if empty
                        useEffect(() => {
                            if (values.startDate && !values.endDate) {
                                setFieldValue("endDate", values.startDate);
                            }
                        }, [values.startDate, values.endDate, setFieldValue]);

                        // Sync Duration when Dates change
                        useEffect(() => {
                            if (isUpdatingRef.current) return;

                            if (values.startDate && values.endDate) {
                                const newDuration = calculateDuration(values.startDate, values.endDate);
                                if (JSON.stringify(newDuration) !== JSON.stringify(values.duration)) {
                                    isUpdatingRef.current = true;
                                    setFieldValue("duration", newDuration);
                                    setTimeout(() => { isUpdatingRef.current = false; }, 0);
                                }
                            } else if (!values.startDate || !values.endDate) {
                                if (values.duration.days !== 0 || values.duration.hours !== 0 || values.duration.minutes !== 0) {
                                    isUpdatingRef.current = true;
                                    setFieldValue("duration", { days: 0, hours: 0, minutes: 0 });
                                    setTimeout(() => { isUpdatingRef.current = false; }, 0);
                                }
                            }
                        }, [values.startDate, values.endDate, values.duration, calculateDuration, setFieldValue]);

                        useEffect(() => {
                            if (isUpdatingRef.current) return;

                            if (values.startDate && (values.duration.days !== 0 || values.duration.hours !== 0 || values.duration.minutes !== 0)) {
                                const currentDuration = calculateDuration(values.startDate, values.endDate);
                                if (JSON.stringify(values.duration) !== JSON.stringify(currentDuration)) {
                                    // Note: calculateEndDate might need to be updated if it expects a single number
                                    // For now, we'll convert duration object to days decimal for calculateEndDate if needed
                                    const durationInDays = values.duration.days + values.duration.hours / 24 + values.duration.minutes / (24 * 60);
                                    const newEndDateIso = calculateEndDate(values.startDate, durationInDays);
                                    if (newEndDateIso) {
                                        isUpdatingRef.current = true;
                                        setFieldValue("endDate", toDateTimeLocal(newEndDateIso));
                                        setTimeout(() => { isUpdatingRef.current = false; }, 0);
                                    }
                                }
                            }
                        }, [values.duration.days, values.duration.hours, values.duration.minutes, values.startDate, values.endDate, calculateDuration, calculateEndDate, toDateTimeLocal, setFieldValue]);

                        return (
                            <Form className="space-y-4">
                                {/* Employee */}
                                <div>
                                    <label className="text-sm font-medium">Employee</label>
                                    <InputField name="employee" disabled />
                                </div>

                                {/* Leave Type */}
                                <div>
                                    <label className="text-sm font-medium">Leave Type</label>
                                    <InputField as="select" name="leaveType" disabled={isPast}>
                                        <option value="">Select</option>
                                        <option value="casual">Casual</option>
                                        <option value="sick">Sick</option>
                                        <option value="paid">Paid</option>
                                        <option value="fullday">Fullday</option>
                                    </InputField>
                                </div>

                                {/* Dates */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="text-sm font-medium">Start Date</label>
                                        <InputField
                                            type="datetime-local"
                                            name="startDate"
                                            disabled={isPast}
                                            min={toDateTimeLocal(new Date())}
                                        />
                                    </div>

                                    <div>
                                        <label className="text-sm font-medium">End Date</label>
                                        <InputField
                                            type="datetime-local"
                                            name="endDate"
                                            disabled={isPast}
                                            min={values.startDate || toDateTimeLocal(new Date())}
                                        />
                                    </div>
                                </div>

                                {/* Duration */}
                                <div>
                                    <label className="text-sm font-medium">Duration</label>
                                    <div className="grid grid-cols-3 gap-2">
                                        <div>
                                            <label className="text-xs text-gray-500">Days</label>
                                            <InputField type="number" name="duration.days" disabled={isPast} />
                                        </div>
                                        <div>
                                            <label className="text-xs text-gray-500">Hours</label>
                                            <InputField type="number" name="duration.hours" disabled={isPast} />
                                        </div>
                                        <div>
                                            <label className="text-xs text-gray-500">Minutes</label>
                                            <InputField type="number" name="duration.minutes" disabled={isPast} />
                                        </div>
                                    </div>
                                </div>
                                <div className="text-xs text-blue-600 bg-blue-50 p-2 rounded">
                                    Total: {values.duration.days}d {values.duration.hours}h {values.duration.minutes}m
                                </div>

                                {/* Reason */}
                                <div>
                                    <label className="text-sm font-medium">Reason</label>
                                    <InputField as="textarea" name="reason" rows="3" disabled={isPast} />
                                </div>

                                {/* Document Upload */}
                                <div>
                                    <label className="text-sm font-medium">Upload Document</label>
                                    <div className="border border-gray-300 rounded-lg p-3 space-y-3">
                                        <div className="flex justify-center">
                                            <label className="cursor-pointer flex items-center gap-2 text-blue-500 font-semibold border border-blue-500 px-4 py-2 rounded-lg hover:bg-blue-50 transition">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                                                </svg>
                                                Upload File
                                                <input
                                                    type="file"
                                                    multiple
                                                    accept="image/*,.pdf,.doc,.docx"
                                                    className="hidden"
                                                    onChange={async (e) => {
                                                        const files = e.currentTarget.files;
                                                        if (files && files.length > 0) {
                                                            const formData = new FormData();
                                                            // Append all files to formData
                                                            Array.from(files).forEach((file) => {
                                                                formData.append("image", file);
                                                            });

                                                            try {
                                                                const uploadUrl = `${import.meta.env.VITE_APP_BACKEND_URL}/hrm/documents/images`;
                                                                const response = await axios.post(uploadUrl, formData, {
                                                                    headers: { "Content-Type": "multipart/form-data" },
                                                                });

                                                                if (response.data) {
                                                                    let newDocs = [];
                                                                    if (response.data.fileInformation && Array.isArray(response.data.fileInformation)) {
                                                                        newDocs = response.data.fileInformation;
                                                                    } else if (Array.isArray(response.data)) {
                                                                        newDocs = response.data;
                                                                    } else if (typeof response.data === 'string') {
                                                                        newDocs = [response.data];
                                                                    }

                                                                    if (newDocs.length > 0) {
                                                                        const currentDocs = Array.isArray(values.document) ? values.document : (values.document ? [values.document] : []);
                                                                        setFieldValue("document", [...currentDocs, ...newDocs]);
                                                                    }
                                                                }
                                                            } catch (error) {
                                                                console.error("Error uploading file:", error);
                                                            }
                                                        }
                                                        // Reset input so same file can be selected again if needed
                                                        e.target.value = null;
                                                    }}
                                                />
                                            </label>
                                        </div>

                                        {/* Uploaded Files List */}
                                        {Array.isArray(values.document) && values.document.length > 0 && (
                                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-4">
                                                {values.document.map((doc, index) => {
                                                    const isString = typeof doc === 'string';
                                                    const fileName = isString ? doc : (doc?.message || 'Invalid File');
                                                    const ext = fileName.split('.').pop().toLowerCase();
                                                    const isImage = ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext);
                                                    const isPdf = ext === 'pdf';

                                                    return (
                                                        <div
                                                            key={index}
                                                            className="relative group border border-gray-300 rounded-lg p-2 flex flex-col items-center justify-center bg-white h-32 hover:border-blue-500 transition-colors cursor-pointer"
                                                            onClick={() => window.open(`${import.meta.env.VITE_APP_BACKEND_URL}/customerUploads/${fileName}`, '_blank')}
                                                        >
                                                            <button
                                                                type="button"
                                                                className={`absolute top-1 right-1 text-gray-400 hover:text-red-500 p-1 bg-white rounded-full shadow-sm opacity-0 group-hover:opacity-100 transition-opacity ${isPast ? 'hidden' : ''}`}
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    const newDocs = [...values.document];
                                                                    newDocs.splice(index, 1);
                                                                    setFieldValue("document", newDocs);
                                                                }}
                                                            >
                                                                <CloseIcon style={{ fontSize: 16 }} />
                                                            </button>

                                                            <div className="flex-1 flex items-center justify-center w-full overflow-hidden">
                                                                {isImage ? (
                                                                    <img
                                                                        src={`${import.meta.env.VITE_APP_BACKEND_URL}/customerUploads/${fileName}`}
                                                                        alt={fileName}
                                                                        className="max-h-full max-w-full object-contain"
                                                                        onError={(e) => { e.target.onerror = null; e.target.src = "https://via.placeholder.com/150?text=Error"; }}
                                                                    />
                                                                ) : isPdf ? (
                                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                                                    </svg>
                                                                ) : (
                                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 011.414.146l5.414 5.414a1 1 0 01.146 1.414V19a2 2 0 01-2 2z" />
                                                                    </svg>
                                                                )}
                                                            </div>

                                                            <span className="text-xs text-center text-gray-600 truncate w-full mt-2 px-1" title={fileName}>
                                                                {fileName.length > 20 ? '...' + fileName.slice(-15) : fileName}
                                                            </span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                                    <PrimaryButton type="button" onClick={onClose} className="!w-full">
                                        Cancel
                                    </PrimaryButton>
                                    <PrimaryButton type="submit" disabled={loading || isPast} className="!w-full">
                                        {loading
                                            ? "Submitting..."
                                            : isPast
                                                ? "View Only"
                                                : editLeave
                                                    ? "Update"
                                                    : "Submit"}
                                    </PrimaryButton>


                                </div>
                            </Form>
                        );
                    }}
                </Formik>
            </div>
        </div>
    );
};

export default LeaveModal;
