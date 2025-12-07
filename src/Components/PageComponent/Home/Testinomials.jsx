import React, { useState, useRef } from "react";
import { Field, Form, Formik, ErrorMessage } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import axios from "axios";
import useGetData from "../../../lib/GetDatas";
import usePostData from "../../../lib/PostData";
import usePatchData from "../../../lib/PatchData";
import useDeleteData from "../../../lib/DeleteData";
import {
  MdDelete,
  MdEdit,
  MdCloudUpload,
  MdClose,
  MdImage,
} from "react-icons/md";
import { BsImages } from "react-icons/bs";
import JoditEditor from "jodit-react";

const validationSchema = Yup.object({
  description: Yup.string()
    .required("Description is required")
    .min(10, "Description must be at least 10 characters"),
  name: Yup.string()
    .required("Name is required")
    .min(2, "Name must be at least 2 characters"),
  position: Yup.string()
    .required("Position is required")
    .min(2, "Position must be at least 2 characters"),
  role: Yup.string()
    .required("Role is required")
    .min(2, "Role must be at least 2 characters"),
  testomonialimageid: Yup.mixed().required("Image is required"),
});

export default function Testimonials() {
  const { data, loading, error, refetch } = useGetData("testinomials");
  const { postData, load: postLoading } = usePostData();
  const { patchData, load: patchLoading } = usePatchData();
  const { deleteData, loading: deleteLoading } = useDeleteData();
  const { data: imagesData, refetch: refetchImages } = useGetData("fileupload");
  const editor = useRef(null);

  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [selectedImageId, setSelectedImageId] = useState(null);
  const [uploadingNewImage, setUploadingNewImage] = useState(false);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error.message}</p>;

  const availableImages =
    imagesData && Array.isArray(imagesData) ? imagesData : [];

  const selectedImage = availableImages.find(
    (img) => img.id === selectedImageId
  );

  // Function to get full image URL
  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return "";

    if (imageUrl.startsWith("http")) {
      return imageUrl;
    }

    if (imageUrl.startsWith("/")) {
      return `https://sitebackend.aayamglobal.com${imageUrl}`;
    }

    return `https://sitebackend.aayamglobal.com/uploads/${imageUrl}`;
  };

  const handleImageSelect = (imageId) => {
    setSelectedImageId(imageId);
  };

  const clearImage = () => {
    setSelectedImageId(null);
  };

  const handleNewImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file (JPEG, PNG, GIF, etc.)");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size should be less than 5MB");
      return;
    }

    setUploadingNewImage(true);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await axios.post(
        "https://sitebackend.aayamglobal.com/fileupload",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      console.log("Image upload response:", response); // Debug log

      if (response && response.data && response.data.id) {
        toast.success("Image uploaded successfully!");
        await refetchImages();
        setSelectedImageId(response.data.id);
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (error) {
      console.error("Image upload error:", error);
      toast.error("Failed to upload image!");
    } finally {
      setUploadingNewImage(false);
      event.target.value = "";
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteData(`testinomials/${id}`);
      toast.success("Deleted successfully!");
      refetch();
    } catch (err) {
      toast.error("Delete failed!");
    }
  };

  const handleUpdate = async (values, { resetForm }) => {
    const imageId = selectedImageId || editItem?.testomonialimageid?.id;

    if (!imageId) {
      toast.error("Please select an image");
      return;
    }

    const payload = {
      description: values.description,
      name: values.name,
      position: values.position,
      role: values.role,
      testomonialimageid: imageId,
    };

    console.log("Update payload:", payload); // Debug log

    try {
      await patchData(`testinomials/${editItem.id}`, payload);
      toast.success("Updated successfully!");
      setEditItem(null);
      setShowForm(false);
      setSelectedImageId(null);
      resetForm();
      refetch();
    } catch (err) {
      console.error("Update error:", err);
      toast.error("Update failed!");
    }
  };

  const handleCreate = async (values, { resetForm }) => {
    if (!selectedImageId) {
      toast.error("Please select an image");
      return;
    }

    const payload = {
      description: values.description,
      name: values.name,
      position: values.position,
      role: values.role,
      testomonialimageid: selectedImageId,
    };

    console.log("Create payload:", payload); // Debug log

    try {
      await postData("testinomials", payload);
      toast.success("Created successfully!");
      setShowForm(false);
      setSelectedImageId(null);
      resetForm();
      refetch();
    } catch (err) {
      console.error("Create error:", err);
      toast.error("Create failed!");
    }
  };

  const handleCancel = () => {
    setEditItem(null);
    setShowForm(false);
    setSelectedImageId(null);
  };

  const formFields = [
    { name: "name", label: "Name", type: "text" },
    { name: "position", label: "Position", type: "text" },
    { name: "role", label: "Role", type: "text" },
  ];

  const editorConfig = {
    height: 200,
    toolbarAdaptive: false,
    toolbarButtonSize: "medium",
    width: "100%",
    minHeight: 150,
    removeButtons: [
      "source",
      "about",
      "outdent",
      "indent",
      "video",
      "print",
      "table",
      "fontsize",
      "brush",
      "file",
    ],
    buttons: [
      "bold",
      "italic",
      "underline",
      "strikethrough",
      "eraser",
      "|",
      "ul",
      "ol",
      "|",
      "left",
      "center",
      "right",
      "justify",
      "|",
      "link",
      "|",
      "undo",
      "redo",
    ],
    showCharsCounter: true,
    showWordsCounter: true,
    showXPathInStatusbar: false,
  };

  return (
    <div className="w-full py-8">
      <div className="flex gap-8 flex-col lg:flex-row">
        {/* LEFT INFO */}
        <div className="w-full lg:w-[25%]">
          <h3 className="text-base font-semibold underline mb-2">
            Testimonials
          </h3>
          <p className="text-sm text-gray-600">
            Add or edit testimonials with name, position, role, and feedback.
          </p>
        </div>

        {/* RIGHT PANEL */}
        <div className="w-full lg:w-[75%]">
          <div className="w-full bg-white rounded-xl shadow-lg p-6 flex flex-col gap-6">
            {/* ADD BUTTON */}
            {!showForm && !editItem && (
              <div className="flex justify-end">
                <button
                  onClick={() => setShowForm(true)}
                  className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold py-2.5 px-6 rounded-full"
                >
                  Add Testimonial
                </button>
              </div>
            )}

            {/* FORM */}
            {(showForm || editItem) && (
              <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                <h4 className="text-lg font-semibold mb-3">
                  {editItem ? "Edit Testimonial" : "Add New Testimonial"}
                </h4>
                <Formik
                  enableReinitialize
                  initialValues={{
                    description: editItem ? editItem.description : "",
                    name: editItem ? editItem.name : "",
                    position: editItem ? editItem.position : "",
                    role: editItem ? editItem.role : "",
                  }}
                  validationSchema={validationSchema}
                  onSubmit={editItem ? handleUpdate : handleCreate}
                >
                  {({
                    handleSubmit,
                    resetForm,
                    setFieldValue,
                    values,
                    errors,
                    touched,
                  }) => (
                    <Form
                      onSubmit={handleSubmit}
                      className="flex flex-col gap-4"
                    >
                      {/* IMAGE SELECTION */}
                      <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-gray-700">
                          Image *
                        </label>

                        {selectedImage || editItem?.testomonialimageid ? (
                          <div className="mb-4">
                            <div className="flex items-center gap-4 mb-3">
                              <span className="text-sm text-green-600 font-medium">
                                Selected Image:
                              </span>
                              <button
                                type="button"
                                onClick={clearImage}
                                className="flex items-center gap-1 text-sm text-red-600 hover:text-red-700"
                              >
                                <MdClose size={16} /> Remove
                              </button>
                            </div>
                            <div className="flex items-center gap-4 p-4 border border-green-200 rounded-lg bg-green-50">
                              <img
                                src={getImageUrl(
                                  selectedImage?.imageurl ||
                                    editItem?.testomonialimageid?.imageurl
                                )}
                                alt="Selected"
                                className="w-20 h-20 object-cover rounded-full border-2 border-red-500"
                                onError={(e) => {
                                  e.target.src =
                                    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-size='10' fill='%239ca3af'%3EImage%3C/text%3E%3C/svg%3E";
                                }}
                              />
                              <div>
                                <p className="font-medium text-sm">
                                  Image ID:{" "}
                                  {selectedImage?.id ||
                                    editItem?.testomonialimageid?.id}
                                </p>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center mb-4">
                            <MdCloudUpload
                              className="mx-auto text-gray-400 mb-3"
                              size={48}
                            />
                            <p className="text-gray-500 mb-2">
                              No image selected
                            </p>
                            <p className="text-gray-400 text-sm mb-4">
                              Choose an image from below or upload a new one
                            </p>
                          </div>
                        )}

                        {/* Upload New Image Button */}
                        <div className="mb-4">
                          <label className="flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold py-2.5 px-4 rounded-full cursor-pointer transition-colors w-fit">
                            <MdCloudUpload size={18} />
                            {uploadingNewImage
                              ? "Uploading..."
                              : "Upload New Image"}
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={handleNewImageUpload}
                              disabled={uploadingNewImage}
                            />
                          </label>
                        </div>

                        {/* Available Images Grid */}
                        <div>
                          <h3 className="text-sm font-medium text-gray-700 mb-3">
                            Available Images ({availableImages.length})
                          </h3>

                          {availableImages.length === 0 ? (
                            <div className="text-center py-6 border border-gray-200 rounded-lg bg-gray-50">
                              <MdImage
                                className="mx-auto text-gray-400 mb-2"
                                size={32}
                              />
                              <p className="text-gray-500 text-sm">
                                No images available
                              </p>
                              <p className="text-gray-400 text-xs mt-1">
                                Upload an image using the button above
                              </p>
                            </div>
                          ) : (
                            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 max-h-60 overflow-y-auto p-2 border border-gray-200 rounded-lg">
                              {availableImages.map((image) => (
                                <div
                                  key={image.id}
                                  className={`relative cursor-pointer border-2 rounded-lg overflow-hidden transition-all ${
                                    selectedImageId === image.id
                                      ? "border-red-500 ring-2 ring-red-200"
                                      : "border-gray-200 hover:border-gray-400"
                                  }`}
                                  onClick={() => handleImageSelect(image.id)}
                                >
                                  <img
                                    src={getImageUrl(image.imageurl)}
                                    alt={`Image ${image.id}`}
                                    className="w-full h-20 object-cover"
                                    onError={(e) => {
                                      e.target.src =
                                        "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-size='10' fill='%239ca3af'%3EImage%3C/text%3E%3C/svg%3E";
                                    }}
                                  />
                                  <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs p-1 text-center">
                                    ID: {image.id}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Manual validation for image */}
                        {!selectedImageId &&
                          !editItem?.testomonialimageid &&
                          touched.testomonialimageid && (
                            <div className="text-red-500 text-sm mt-1">
                              Image is required
                            </div>
                          )}
                      </div>

                      {/* TEXT FIELDS */}
                      {formFields.map((field) => (
                        <div key={field.name} className="flex flex-col gap-1">
                          <label className="text-sm font-medium text-gray-700">
                            {field.label} *
                          </label>
                          <Field
                            name={field.name}
                            type={field.type}
                            placeholder={`Enter ${field.label.toLowerCase()}`}
                            className="border border-gray-300 px-3 py-2 rounded-md outline-0 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                          />
                          <ErrorMessage
                            name={field.name}
                            component="div"
                            className="text-red-500 text-sm"
                          />
                        </div>
                      ))}

                      {/* DESCRIPTION */}
                      <div className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-gray-700">
                          Description *
                        </label>
                        <JoditEditor
                          ref={editor}
                          value={values.description}
                          config={editorConfig}
                          onBlur={(content) => {
                            setFieldValue("description", content);
                          }}
                        />
                        <ErrorMessage
                          name="description"
                          component="div"
                          className="text-red-500 text-sm mt-1"
                        />
                      </div>

                      {/* ACTION BUTTONS */}
                      <div className="flex gap-3 pt-2">
                        <button
                          type="submit"
                          disabled={
                            postLoading ||
                            patchLoading ||
                            (!selectedImageId && !editItem?.testomonialimageid)
                          }
                          className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold py-2.5 px-6 rounded-full disabled:bg-gray-400 disabled:cursor-not-allowed"
                        >
                          {editItem
                            ? patchLoading
                              ? "Updating..."
                              : "Update Testimonial"
                            : postLoading
                            ? "Creating..."
                            : "Add Testimonial"}
                        </button>
                        <button
                          type="button"
                          onClick={handleCancel}
                          className="bg-gray-400 hover:bg-gray-500 text-white text-sm font-semibold py-2.5 px-6 rounded-full"
                        >
                          Cancel
                        </button>
                      </div>
                    </Form>
                  )}
                </Formik>
              </div>
            )}

            {/* TESTIMONIALS GRID */}
            {!showForm && !editItem && (
              <div>
                <h4 className="text-lg font-semibold mb-3">
                  Current Testimonials ({data.length})
                </h4>

                {data.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {data.map((val) => (
                      <div
                        key={val.id}
                        className="bg-gray-50 rounded-lg p-4 border border-gray-200 group relative flex flex-col items-center text-center gap-3"
                      >
                        <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-red-500">
                          {val.testomonialimageid?.imageurl ? (
                            <img
                              src={getImageUrl(val.testomonialimageid.imageurl)}
                              alt={val.name}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                e.target.src =
                                  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-size='10' fill='%239ca3af'%3EImage%3C/text%3E%3C/svg%3E";
                              }}
                            />
                          ) : (
                            <BsImages className="text-gray-400 w-full h-full p-4" />
                          )}
                        </div>
                        <h5 className="font-semibold text-gray-800 text-sm">
                          {val.name}
                        </h5>
                        <p className="text-red-600 font-medium text-xs">
                          {val.position}
                        </p>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 mt-2">
                          <button
                            onClick={() => setEditItem(val)}
                            className="flex items-center gap-1 text-blue-600 hover:text-blue-700 text-xs font-medium px-2 py-1 border border-blue-200 rounded hover:bg-blue-50"
                          >
                            <MdEdit className="text-xs" /> Edit
                          </button>
                          <button
                            onClick={() => handleDelete(val.id)}
                            disabled={deleteLoading}
                            className="flex items-center gap-1 text-red-600 hover:text-red-700 text-xs font-medium px-2 py-1 border border-red-200 rounded hover:bg-red-50 disabled:opacity-50"
                          >
                            <MdDelete className="text-xs" /> Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-6 border-2 border-dashed border-gray-300 rounded-lg">
                    <BsImages className="text-gray-300 text-3xl mx-auto mb-2" />
                    <p className="text-gray-500 text-sm">
                      No testimonials found
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                      Add your first testimonial using the button above
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
