import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import Swal from "sweetalert2";

// ไอคอน SVG สำหรับใช้ใน UI
const UploadIcon = () => (
  <svg
    className="w-8 h-8 mb-4 text-gray-500"
    aria-hidden="true"
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 20 16"
  >
    <path
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"
    />
  </svg>
);

const FileIcon = () => (
  <svg
    className="w-5 h-5 mr-2 text-gray-500"
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
    />
  </svg>
);

// คอมโพเนนต์หลักของแอปพลิเคชัน
export default function RegisterPage() {
  // State สำหรับเก็บข้อมูลในฟอร์ม
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });

  // State สำหรับเก็บไฟล์ที่จะอัปโหลดและสถานะความคืบหน้า
  const [filesToUpload, setFilesToUpload] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  // สร้าง ref สำหรับ input file
  const fileInputRef = useRef(null);
  // ฟังก์ชันสำหรับจัดการการเปลี่ยนแปลงของ input ในฟอร์ม
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({ ...prevState, [name]: value }));
  };

  // ฟังก์ชันสำหรับจัดการเมื่อมีการเลือกไฟล์
  const handleFileChange = (e) => {
    console.log("handleFileChange");
    // แปลง FileList ที่ได้มาเป็น Array และสร้าง Object สำหรับแต่ละไฟล์
    const selectedFiles = Array.from(e.target.files).map((file) => ({
      id: self.crypto.randomUUID(), // สร้าง ID ที่ไม่ซ้ำกันสำหรับแต่ละไฟล์
      file: file,
      progress: 0, // ความคืบหน้าเริ่มต้นที่ 0
      status: "pending", // สถานะเริ่มต้น
    }));
    setFilesToUpload((prevFiles) => [...prevFiles, ...selectedFiles]);
    // Reset input value หลังจากเลือกไฟล์เสร็จ
    // เพื่อให้สามารถเลือกไฟล์เดิมได้อีกครั้ง
    e.target.value = "";
  };

  // ฟังก์ชันสำหรับลบไฟล์ออกจากรายการ
  const removeFile = (id) => {
    if (isUploading) return; // ไม่อนุญาตให้ลบขณะกำลังอัปโหลด
    setFilesToUpload((files) => files.filter((file) => file.id !== id));
    // Clear input file value เพื่อให้สามารถเลือกไฟล์เดิมได้
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // ฟังก์ชันสำหรับล้างไฟล์ทั้งหมด
  const clearAllFiles = () => {
    if (isUploading) return;

    setFilesToUpload([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // ฟังก์ชันสำหรับจัดการการ submit ฟอร์ม
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (filesToUpload.length === 0 || isUploading) {
      alert(
        "กรุณาเลือกไฟล์ก่อนทำการอัปโหลด หรือรอการอัปโหลดปัจจุบันให้เสร็จสิ้น"
      );
      return;
    }

    setIsUploading(true);

    await Promise.all(
      filesToUpload.map(async (file) => {
        const formData = new FormData();
        formData.append("files", file.file);
        console.log("formData,", formData);
        console.log("file.file", file.file);

        try {
          await axios.post("http://localhost:3000/api/upload", formData, {
            onUploadProgress: (progressEvent) => {
              const percentage = Math.round(
                (progressEvent.loaded * 100) / progressEvent.total
              );
              setFilesToUpload((prevFiles) =>
                prevFiles.map((f) =>
                  f.id === file.id
                    ? { ...f, progress: percentage, status: "done" }
                    : f
                )
              );
            },
          });
        } catch (error) {
          console.error(`Error uploading ${file.file.name}:`, error);
          setFilesToUpload((prevFiles) =>
            prevFiles.map((f) =>
              f.id === file.id ? { ...f, status: "error" } : f
            )
          );
          throw error; // Re-throw to be caught by outer try-catch
        }
      })
    );
  };

  useEffect(() => {
    if (isUploading) {
      const CheckFileDone = filesToUpload.filter(
        (item) => item.status === "done" && item
      );
      const CheckFileError = filesToUpload.filter(
        (item) => item.status === "error" && item
      );
      console.log(CheckFileDone);

      if (CheckFileDone.length === filesToUpload.length) {
        Swal.fire({
          title: "ลงทะเบียนสำเร็จ!",
          icon: "success",
        }).then((res) => {
          setFilesToUpload([]);
          setIsUploading(false);
          window.location.reload();
        });
      } else if (CheckFileError.length > 0) {
        Swal.fire({
          title: "ลงทะเบียนไม่สำเร็จ!",
          text: "เนื่องจากไฟล์ที่อัปโหลดมีปัญหา กรุณาอัปโหลดไฟล์อีกครั้ง.",
          icon: "error",
        }).then((res) => {
          setIsUploading(false);
        });
      }
    } else {
      console.log(filesToUpload);
    }
  }, [filesToUpload]);

  return (
    <div className="bg-slate-100 min-h-screen flex items-center justify-center font-sans p-4">
      <div className="w-full max-w-2xl bg-white rounded-lg shadow-xl p-8">
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-2">
          สร้างบัญชีผู้ใช้
        </h1>
        <p className="text-center text-gray-500 mb-8">
          กรอกข้อมูลและอัปโหลดเอกสารที่จำเป็น
        </p>

        <form onSubmit={handleSubmit}>
          {/* ส่วนของข้อมูลผู้ใช้ */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="flex flex-col items-start">
              <label
                className="block text-gray-700 text-sm font-semibold mb-2"
                htmlFor="username"
              >
                ชื่อผู้ใช้
              </label>
              <input
                className="w-full px-4 py-2 text-gray-700 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                id="username"
                name="username"
                type="text"
                placeholder="เช่น somchai_k"
                onChange={handleInputChange}
                value={formData.username}
                required
              />
            </div>
            <div className="flex flex-col items-start">
              <label
                className="block text-gray-700 text-sm font-semibold mb-2"
                htmlFor="email"
              >
                อีเมล
              </label>
              <input
                className="w-full px-4 py-2 text-gray-700 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                id="email"
                name="email"
                type="email"
                placeholder="example@email.com"
                onChange={handleInputChange}
                value={formData.email}
                required
              />
            </div>
            <div className="md:col-span-2 flex flex-col items-start">
              <label
                className="block text-gray-700 text-sm font-semibold mb-2"
                htmlFor="password"
              >
                รหัสผ่าน
              </label>
              <input
                className="w-full px-4 py-2 text-gray-700 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                onChange={handleInputChange}
                value={formData.password}
                required
              />
            </div>
          </div>

          {/* ส่วนของการอัปโหลดไฟล์ */}
          <div className="mb-6">
            <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-3 mb-2">
              <label className="block text-gray-700 text-sm font-semibold">
                อัปโหลดเอกสาร (เลือกได้หลายไฟล์)
              </label>
              {filesToUpload.length > 0 && (
                <button
                  type="button"
                  onClick={clearAllFiles}
                  className={`text-sm text-red-500 hover:text-red-700 transition-colors text-right ${
                    isUploading ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                  disabled={isUploading}
                >
                  ล้างไฟล์ทั้งหมด
                </button>
              )}
            </div>
            <div className="flex items-center justify-center w-full">
              <label
                htmlFor="dropzone-file"
                className="flex flex-col items-center justify-center w-full h-48 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors"
              >
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <UploadIcon />
                  <p className="mb-2 text-sm text-gray-500">
                    <span className="font-semibold">คลิกเพื่ออัปโหลด</span>{" "}
                    หรือลากไฟล์มาวาง
                  </p>
                  <p className="text-xs text-gray-500">
                    รองรับไฟล์ PNG, JPG, PDF (ขนาดไม่เกิน 10MB)
                  </p>
                </div>
                <input
                  id="dropzone-file"
                  type="file"
                  className="hidden"
                  multiple
                  onChange={handleFileChange}
                />
              </label>
            </div>
          </div>
          {/* รายการไฟล์ที่เลือก */}
          {filesToUpload.length > 0 && (
            <div className="mb-6 space-y-3">
              <h3 className="font-semibold text-gray-700">ไฟล์ที่เลือก:</h3>

              {filesToUpload.map((fileObject) => (
                <div
                  key={fileObject.id}
                  className="bg-slate-50 p-3 rounded-lg grid grid-cols-1 md:grid-cols-2 items-center "
                >
                  <div className="flex items-center min-w-0">
                    <FileIcon />
                    <span className="text-sm text-gray-800 truncate mr-2">
                      {fileObject.file.name}
                    </span>
                    <span className="text-xs text-gray-500">
                      ({(fileObject.file.size / 1024).toFixed(2)} KB)
                    </span>
                  </div>
                  <div className="flex items-center w-full md:w-1/2">
                    <div className="w-full bg-gray-200 rounded-full h-2.5 mr-3">
                      {fileObject.status === "error" ? (
                        <div className="bg-red-600 h-2.5 rounded-full w-full"></div>
                      ) : (
                        <div
                          className="bg-blue-600 h-2.5 rounded-full"
                          style={{ width: `${fileObject.progress}%` }}
                        ></div>
                      )}
                    </div>
                    <span
                      className={`text-sm font-medium  ${
                        fileObject.status === "error"
                          ? " text-red-700"
                          : " text-gray-700"
                      }`}
                    >
                      {fileObject.status === "error"
                        ? "error"
                        : `${fileObject.progress}%`}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFile(fileObject.id)}
                      className={`ml-3 text-red-500 hover:text-red-700 transition-colors ${
                        isUploading ? "opacity-50 cursor-not-allowed" : ""
                      }`}
                      disabled={isUploading}
                      aria-label="Remove file"
                    >
                      <svg
                        className="w-5 h-5"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="m9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ปุ่ม Submit */}
          <div className="flex items-center justify-end">
            <button
              className={`w-full md:w-auto px-6 py-3 text-white font-bold rounded-lg transition-colors ${
                isUploading
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              }`}
              type="submit"
              disabled={isUploading}
            >
              {isUploading ? "กำลังอัปโหลด..." : "ลงทะเบียน"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
