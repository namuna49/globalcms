import React, { useRef, useState } from "react";
import { Field, Form, Formik, ErrorMessage } from "formik";
import * as Yup from "yup";
import { BsImages } from "react-icons/bs";
import toast from "react-hot-toast";
import JoditEditor from "jodit-react";
import useGetData from "../../../lib/GetDatas";
import usePatchData from "../../../lib/PatchData";
import usePostData from "../../../lib/PostData";
import axios from "axios";

const validationSchema = Yup.object({
  title: Yup.string()
    .required("Title is required")
    .min(2, "Title must be at least 2 characters")
    .max(100, "Title must not exceed 100 characters"),
  subtitle: Yup.string()
    .required("Subtitle is required")
    .min(2, "Subtitle must be at least 2 characters")
    .max(200, "Subtitle must not exceed 200 characters"),
  description: Yup.string()
    .required("Description is required")
    .min(10, "Description must be at least 10 characters"),
  imageid: Yup.mixed().required("Image is required"),
});

export default function TakeActionNow() {
  const editor = useRef(null);
  const { data, loading, error, refetch } = useGetData("takeactionnow");
  const { patchData, load: patchLoading } = usePatchData();
  const { postData, load: postLoading } = usePostData();
  const [showUpdateForm, setShowUpdateForm] = useState(false);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error.message}</p>;

  const takeActionItem = data && data.length > 0 ? data[0] : null;

  const handleUpdate = async (values, { resetForm }) => {
    const payload = {
      title: values.title,
      subtitle: values.subtitle,
      description: values.description,
      imageid: values.imageid,
    };

    try {
      if (takeActionItem) {
        await patchData(`takeactionnow/${takeActionItem.id}`, payload);
        toast.success("Updated successfully!");
      } else {
        await postData("takeactionnow", payload);
        toast.success("Created successfully!");
      }

      setShowUpdateForm(false);
      refetch();
      resetForm();
    } catch (err) {
      console.error(err);
      toast.error("Update failed!");
    }
  };

  const handleFileUpload = async (file, setFieldValue) => {
    if (!file) return;

    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await axios.post(
        "https://sitebackend.aayamglobal.com/fileupload",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      const uploaded = res.data;
      setFieldValue("imageid", uploaded?.id || "");
      setFieldValue("imageUrl", uploaded?.imageurl || "");
      toast.success("Image uploaded successfully!");
    } catch (err) {
      console.error("Image upload failed:", err);
      toast.error("Image upload failed!");
    }
  };

  const formFields = [
    { name: "title", label: "Title", type: "text" },
    { name: "subtitle", label: "Subtitle", type: "text" },
  ];

  return (
    <div className="w-full py-10">
      <div className="flex gap-10 flex-col lg:flex-row">
        {/* LEFT PANEL */}
        <div className="w-full lg:w-[25%]">
          <h3 className="text-base font-semibold underline mb-2">
            Take Action Now
          </h3>
          <p className="text-sm text-gray-600">
            Update the title, subtitle, image, and description for this section.
          </p>
        </div>

        {/* RIGHT PANEL */}
        <div className="w-full lg:w-[75%]">
          <div className="bg-white rounded-xl shadow-xl p-6 flex flex-col gap-6">
            {!takeActionItem && !showUpdateForm ? (
              <div className="text-center py-8 text-gray-500">
                <p>No data found.</p>
                <button
                  type="button"
                  onClick={() => setShowUpdateForm(true)}
                  className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold py-2.5 px-6 rounded-full mt-4"
                >
                  Create Take Action Now
                </button>
              </div>
            ) : (
              <Formik
                enableReinitialize
                initialValues={{
                  imageid: takeActionItem?.imageid?.id || "",
                  imageUrl: takeActionItem?.imageid?.imageurl || "",
                  title: takeActionItem?.title || "",
                  subtitle: takeActionItem?.subtitle || "",
                  description: takeActionItem?.description || "",
                }}
                validationSchema={validationSchema}
                onSubmit={handleUpdate}
              >
                {({ handleSubmit, setFieldValue, values }) => (
                  <Form className="flex flex-col gap-4" onSubmit={handleSubmit}>
                    {/* IMAGE */}
                    <div className="flex flex-col gap-1 w-full">
                      <label className="text-sm font-medium text-gray-700">
                        Image *
                      </label>
                      <label
                        htmlFor="take-action-image"
                        className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-6 cursor-pointer hover:border-red-500 transition-colors bg-gray-50 min-h-[130px]"
                      >
                        {values.imageUrl ? (
                          <img
                            src={values.imageUrl}
                            alt="preview"
                            className="w-40 h-40 object-cover rounded-lg shadow-md mx-auto"
                          />
                        ) : (
                          <div className="text-center">
                            <BsImages className="text-gray-400 text-4xl mb-2 mx-auto" />
                            <p className="text-gray-500 text-sm">
                              Click to upload
                            </p>
                          </div>
                        )}
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        id="take-action-image"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            handleFileUpload(file, setFieldValue);
                          }
                        }}
                      />
                      <ErrorMessage
                        name="imageid"
                        component="div"
                        className="text-red-500 text-xs mt-1"
                      />
                    </div>

                    {/* SHOW FORM ON TOGGLE */}
                    {showUpdateForm && (
                      <>
                        {/* TITLE & SUBTITLE */}
                        {formFields.map((field) => (
                          <div
                            key={field.name}
                            className="flex flex-col gap-1 w-full"
                          >
                            <label className="text-sm font-medium text-gray-700">
                              {field.label} *
                            </label>
                            <Field
                              name={field.name}
                              type={field.type}
                              placeholder={`Enter ${field.label.toLowerCase()}`}
                              className="border border-gray-300 px-4 py-2 rounded-md outline-0 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                            />
                            <ErrorMessage
                              name={field.name}
                              component="div"
                              className="text-red-500 text-xs mt-1"
                            />
                          </div>
                        ))}

                        {/* DESCRIPTION */}
                        <div className="flex flex-col gap-1 w-full">
                          <label className="text-sm font-medium text-gray-700">
                            Description *
                          </label>
                          <JoditEditor
                            ref={editor}
                            value={values.description}
                            config={{
                              height: 250,
                              toolbarAdaptive: false,
                              width: "100%",
                              minHeight: 200,
                            }}
                            onBlur={(content) =>
                              setFieldValue("description", content)
                            }
                          />
                          <ErrorMessage
                            name="description"
                            component="div"
                            className="text-red-500 text-xs mt-1"
                          />
                        </div>
                      </>
                    )}

                    {/* ACTION BUTTONS */}
                    <div className="flex gap-3 pt-2">
                      {!showUpdateForm && (
                        <button
                          type="button"
                          onClick={() => setShowUpdateForm(true)}
                          className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold py-2.5 px-6 rounded-full"
                        >
                          {takeActionItem
                            ? "Update Take Action Now"
                            : "Create Take Action Now"}
                        </button>
                      )}
                      {showUpdateForm && (
                        <>
                          <button
                            type="submit"
                            disabled={patchLoading || postLoading}
                            className="bg-red-600 hover:bg-red-700 text-white text-sm font-semibold py-2.5 px-10 rounded-full disabled:bg-gray-400 disabled:cursor-not-allowed"
                          >
                            {patchLoading || postLoading
                              ? "Saving..."
                              : "Save Changes"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowUpdateForm(false)}
                            className="bg-gray-400 hover:bg-gray-500 text-white text-sm font-semibold py-2.5 px-6 rounded-full"
                          >
                            Cancel
                          </button>
                        </>
                      )}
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
