import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { BsImages } from "react-icons/bs";
import toast from "react-hot-toast";
import axios from "axios";
import { useState } from "react";
import useGetData from "../../../lib/GetDatas";
import usePatchData from "../../../lib/PatchData";
import usePostData from "../../../lib/PostData";
import { MdDelete, MdCloudUpload, MdClose, MdImage } from "react-icons/md";

const schema = Yup.object().shape({
  title: Yup.string().required("Title is required"),
  description: Yup.string().required("Description is required"),
  imageid: Yup.mixed().required("Image is required"),
});

export default function AboutUsGroupType() {
  const { data, loading, error, refetch } = useGetData("aboutusgrouptypes");
  const { data: imagesData, refetch: refetchImages } = useGetData("fileupload");
  const { patchData, load: patchLoading } = usePatchData();
  const { post: postData, load: postLoading } = usePostData();

  const [editItem, setEditItem] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedImageId, setSelectedImageId] = useState(null);
  const [uploadingNewImage, setUploadingNewImage] = useState(false);

  // Get available images from fileupload endpoint
  const availableImages =
    imagesData && Array.isArray(imagesData) ? imagesData : [];

  // Find the selected image object for preview
  const selectedImage = availableImages.find(
    (img) => img.id === selectedImageId
  );

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-500">Error: {error.message}</p>;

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

      const response = await postData("fileupload", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response && response.id) {
        toast.success("Image uploaded successfully!");
        await refetchImages();
        setSelectedImageId(response.id);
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

  const handleImageSelect = (imageId) => {
    setSelectedImageId(imageId);
  };

  const clearImage = () => {
    setSelectedImageId(null);
  };

  const handleSubmit = async (values, { resetForm }) => {
    if (!selectedImageId) {
      toast.error("Please select an image first");
      return;
    }

    const payload = {
      title: values.title,
      description: values.description,
      imageid: selectedImageId, // Send only the ID number
    };

    console.log("Submitting payload:", payload);

    try {
      if (editItem) {
        await patchData(`aboutusgrouptypes/${editItem.id}`, payload);
        toast.success("Group type updated successfully!");
        setEditItem(null);
        setShowForm(false);
        setSelectedImageId(null);
        refetch();
        resetForm();
      } else {
        await postData("aboutusgrouptypes", payload);
        toast.success("Group type created successfully!");
        setShowForm(false);
        setSelectedImageId(null);
        refetch();
        resetForm();
      }
    } catch (err) {
      console.error("Save error:", err);
      toast.error("Save failed!");
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(
        `https://sitebackend.aayamglobal.com/aboutusgrouptypes/${id}`
      );
      toast.success("Deleted successfully!");
      refetch();
    } catch (err) {
      console.error(err);
      toast.error("Delete failed!");
    }
  };

  const getImageUrl = (imageData) => {
    if (!imageData) return "";

    if (typeof imageData === "string") {
      return imageData;
    }

    if (imageData.imageurl) {
      if (imageData.imageurl.includes("localhost:5000")) {
        const filename = imageData.imageurl.split("/").pop();
        return `https://sitebackend.aayamglobal.com/uploads/${filename}`;
      }
      return imageData.imageurl;
    }

    return "";
  };

  const currentItem = editItem || null;

  // Set selected image when editing
  if (editItem && !selectedImageId) {
    const editImageId = editItem.imageid?.id || editItem.imageid;
    if (editImageId) {
      setSelectedImageId(editImageId);
    }
  }

  return (
    <div className="w-full py-10">
      <div className="flex gap-10">
        <div className="w-[25%]">
          <h3 className="text-base font-semibold underline mb-2">
            About Us Group Type
          </h3>
          <p className="text-sm text-gray-600">
            Manage About Us group types including image, title, and description.
          </p>
        </div>

        <div className="w-[75%]">
          <div className="bg-white rounded-xl shadow-xl p-6 flex flex-col gap-6">
            {!showForm ? (
              <div>
                <div className="flex justify-between mb-4">
                  <h4 className="text-lg font-semibold">Current Group Types</h4>
                  <button
                    onClick={() => {
                      setShowForm(true);
                      setSelectedImageId(null);
                    }}
                    className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold py-2 px-6 rounded-full"
                  >
                    Add New
                  </button>
                </div>

                {data?.length > 0 ? (
                  <div className="grid grid-cols-2 gap-5">
                    {data.map((val) => (
                      <div
                        key={val.id}
                        className="bg-gray-100 relative rounded-lg shadow-md p-6 border border-gray-200 group"
                      >
                        <div className="flex items-start gap-4">
                          {val.imageid && (
                            <img
                              src={getImageUrl(val.imageid)}
                              alt={val.title}
                              className="h-16 w-16 object-cover rounded-lg"
                              onError={(e) => {
                                e.target.src =
                                  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='monospace' font-size='10' fill='%239ca3af'%3EImage%3C/text%3E%3C/svg%3E";
                              }}
                            />
                          )}
                          <div>
                            <div className="text-lg font-bold text-gray-800">
                              {val.title}
                            </div>
                            <div
                              className="text-sm text-gray-700 mt-2 line-clamp-3"
                              dangerouslySetInnerHTML={{
                                __html: val.description,
                              }}
                            ></div>
                          </div>
                        </div>

                        <div className="flex gap-3 absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <button
                            onClick={() => handleDelete(val.id)}
                            className="h-8 w-8 text-red-600 bg-white flex items-center justify-center rounded-md shadow-sm border border-gray-300 hover:bg-gray-50"
                          >
                            <MdDelete />
                          </button>
                          <button
                            onClick={() => {
                              setEditItem(val);
                              setShowForm(true);
                            }}
                            className="h-8 w-16 text-blue-600 bg-white flex items-center justify-center font-medium text-sm rounded-md shadow-sm border border-gray-300 hover:bg-gray-50"
                          >
                            Edit
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center">No data found.</p>
                )}
              </div>
            ) : (
              <Formik
                enableReinitialize
                initialValues={{
                  title: currentItem?.title || "",
                  description: currentItem?.description || "",
                }}
                validationSchema={schema}
                onSubmit={handleSubmit}
              >
                {({ values, handleSubmit, errors, touched }) => (
                  <Form className="flex flex-col gap-6" onSubmit={handleSubmit}>
                    {/* Image Selection */}
                    <div className="flex flex-col gap-1">
                      <label className="text-sm font-medium text-gray-700">
                        Image *
                      </label>

                      {selectedImage ? (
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
                              src={selectedImage.imageurl}
                              alt="Selected"
                              className="w-20 h-20 object-cover rounded-md border"
                            />
                            <div>
                              <p className="font-medium text-sm">
                                Image ID: {selectedImage.id}
                              </p>
                              <p className="text-gray-500 text-xs truncate max-w-xs">
                                {selectedImage.imageurl}
                              </p>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center mb-4">
                          <BsImages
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
                        <label className="flex items-center justify-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium py-3 px-4 rounded-lg cursor-pointer transition border border-gray-300">
                          <MdCloudUpload size={20} />
                          {uploadingNewImage
                            ? "Uploading..."
                            : "Upload New Image"}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleNewImageUpload}
                            className="hidden"
                            disabled={uploadingNewImage}
                          />
                        </label>
                        <p className="text-gray-500 text-xs mt-2 text-center">
                          Supported formats: JPEG, PNG, GIF • Max size: 5MB
                        </p>
                      </div>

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
                                  src={image.imageurl}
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

                      {!selectedImageId && touched.imageid && (
                        <div className="text-red-500 text-sm mt-1">
                          Image is required
                        </div>
                      )}
                    </div>

                    {/* Title */}
                    <div className="flex flex-col gap-1">
                      <label className="text-sm font-medium text-gray-700">
                        Title *
                      </label>
                      <Field
                        name="title"
                        type="text"
                        placeholder="Enter title"
                        className="border border-gray-300 px-4 py-2 rounded-md outline-0 focus:border-red-500 focus:ring-1 focus:ring-red-500 transition"
                      />
                      <ErrorMessage
                        name="title"
                        component="div"
                        className="text-red-500 text-sm"
                      />
                    </div>

                    {/* Description */}
                    <div className="flex flex-col gap-1">
                      <label className="text-sm font-medium text-gray-700">
                        Description *
                      </label>
                      <Field
                        as="textarea"
                        name="description"
                        rows="4"
                        placeholder="Enter description"
                        className="border border-gray-300 px-4 py-2 rounded-md outline-0 focus:border-red-500 focus:ring-1 focus:ring-red-500 transition"
                      />
                      <ErrorMessage
                        name="description"
                        component="div"
                        className="text-red-500 text-sm"
                      />
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-3">
                      <button
                        type="submit"
                        disabled={
                          postLoading ||
                          patchLoading ||
                          uploadingNewImage ||
                          !selectedImageId
                        }
                        className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold py-2.5 px-10 rounded-full disabled:bg-gray-400 disabled:cursor-not-allowed"
                      >
                        {editItem
                          ? patchLoading
                            ? "Updating..."
                            : "Update"
                          : postLoading
                          ? "Creating..."
                          : "Create"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowForm(false);
                          setEditItem(null);
                          setSelectedImageId(null);
                        }}
                        className="bg-gray-400 hover:bg-gray-500 text-white text-sm font-semibold py-2.5 px-6 rounded-full"
                      >
                        Cancel
                      </button>
                    </div>
                  </Form>
                )}
              </Formik>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
