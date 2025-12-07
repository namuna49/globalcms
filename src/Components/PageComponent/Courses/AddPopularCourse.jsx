import React, { useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import usePostData from "../../../lib/PostData";
import useGetData from "../../../lib/GetDatas";
import { MdCloudUpload, MdClose, MdImage } from "react-icons/md";
import { BsArrowLeft } from "react-icons/bs";
import { useNavigate } from "react-router-dom";

const schema = Yup.object().shape({
  course: Yup.string().required("Course name is required"),
  coursetype: Yup.string().required("Course type is required"),
  coursetitle: Yup.string().required("Course title is required"),
  coursedescription: Yup.string().required("Course description is required"),
});

const AddPopularCourse = () => {
  const { post, load } = usePostData();
  const { data: imagesData, refetch: refetchImages } = useGetData("fileupload");
  const [selectedImageId, setSelectedImageId] = useState(null);
  const [uploadingNewImage, setUploadingNewImage] = useState(false);
  const navigate = useNavigate();

  // Get available images from fileupload endpoint
  const availableImages =
    imagesData && Array.isArray(imagesData) ? imagesData : [];

  // Find the selected image object for preview
  const selectedImage = availableImages.find(
    (img) => img.id === selectedImageId
  );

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
      formData.append("image", file); // Changed from "images" to "image"

      const response = await post("fileupload", formData, {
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
      // Clear the file input
      event.target.value = "";
    }
  };

  const handleSubmit = async (values, { resetForm }) => {
    try {
      if (!selectedImageId) {
        toast.error("Please select or upload a course image");
        return;
      }

      const payload = {
        course: values.course,
        coursetype: values.coursetype,
        coursetitle: values.coursetitle,
        coursedescription: values.coursedescription,
        courseimageid: selectedImageId, // Send only the ID number
      };

      console.log("Sending payload:", payload);

      await post("popularcourses", payload);

      toast.success("Course added successfully!");
      resetForm();
      setSelectedImageId(null);
      navigate("/courses");
    } catch (error) {
      console.error("Course submission failed:", error);
      toast.error("Failed to add course!");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/30 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <button
              onClick={() => navigate("/courses")}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-800 transition-colors bg-white rounded-lg shadow-sm border border-gray-200 px-4 py-2 hover:shadow-md"
            >
              <BsArrowLeft className="w-4 h-4" />
              <span className="font-medium">Back to Courses</span>
            </button>
          </div>
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Add New Course
            </h1>
            <p className="text-gray-600">
              Create a new popular course for your institution
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-8">
            <Formik
              initialValues={{
                course: "",
                coursetype: "",
                coursetitle: "",
                coursedescription: "",
              }}
              validationSchema={schema}
              onSubmit={handleSubmit}
            >
              {({ isSubmitting }) => (
                <Form className="space-y-8">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Course Name */}
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-gray-900">
                        Course Name *
                      </label>
                      <Field
                        name="course"
                        type="text"
                        placeholder="e.g., Computer Science, Business Administration"
                        className="w-full border border-gray-300 rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200 bg-white placeholder-gray-400"
                      />
                      <ErrorMessage
                        name="course"
                        component="div"
                        className="text-red-600 text-sm mt-1"
                      />
                    </div>

                    {/* Course Type */}
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-gray-900">
                        Course Type *
                      </label>
                      <Field
                        name="coursetype"
                        as="select"
                        className="w-full border border-gray-300 rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200 bg-white"
                      >
                        <option value="">Select Course Type</option>
                        <option value="Technical">Technical</option>
                        <option value="General">General</option>
                        <option value="Professional">Professional</option>
                        <option value="Vocational">Vocational</option>
                      </Field>
                      <ErrorMessage
                        name="coursetype"
                        component="div"
                        className="text-red-600 text-sm mt-1"
                      />
                    </div>
                  </div>

                  {/* Course Title */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-900">
                      Course Title *
                    </label>
                    <Field
                      name="coursetitle"
                      type="text"
                      placeholder="e.g., Bachelor of Computer Science, MBA Program"
                      className="w-full border border-gray-300 rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200 bg-white placeholder-gray-400"
                    />
                    <ErrorMessage
                      name="coursetitle"
                      component="div"
                      className="text-red-600 text-sm mt-1"
                    />
                  </div>

                  {/* Course Description */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-900">
                      Course Description *
                    </label>
                    <Field
                      name="coursedescription"
                      as="textarea"
                      rows="6"
                      placeholder="Provide a comprehensive description of the course, including key features, learning outcomes, and benefits..."
                      className="w-full border border-gray-300 rounded-xl px-4 py-3.5 focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-all duration-200 bg-white placeholder-gray-400 resize-vertical"
                    />
                    <ErrorMessage
                      name="coursedescription"
                      component="div"
                      className="text-red-600 text-sm mt-1"
                    />
                  </div>

                  {/* Course Image Section - UPDATED TO MATCH AddEvent FORMAT */}
                  <div className="space-y-4">
                    <label className="block text-sm font-semibold text-gray-900">
                      Course Image *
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
                        <MdCloudUpload
                          className="mx-auto text-gray-400 mb-3"
                          size={48}
                        />
                        <p className="text-gray-500 mb-2">No image selected</p>
                        <p className="text-gray-400 text-sm mb-4">
                          Choose an image from below or upload a new one
                        </p>
                      </div>
                    )}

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
                  </div>

                  {/* Submit */}
                  <div className="flex gap-4 pt-6 border-t border-gray-200">
                    <button
                      type="submit"
                      disabled={load || isSubmitting}
                      className="bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold py-3.5 px-8 rounded-xl shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {isSubmitting || load ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          Creating Course...
                        </>
                      ) : (
                        "Create Course"
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => navigate("/courses")}
                      className="bg-gray-500 hover:bg-gray-600 text-white font-semibold py-3.5 px-8 rounded-xl shadow-md"
                    >
                      Cancel
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddPopularCourse;
