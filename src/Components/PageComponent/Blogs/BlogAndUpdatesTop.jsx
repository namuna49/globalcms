import React, { useRef, useState } from "react";
import { Field, Form, Formik, ErrorMessage } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import JoditEditor from "jodit-react";
import useGetData from "../../../lib/GetDatas";
import usePatchData from "../../../lib/PatchData";
import usePostData from "../../../lib/PostData";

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
});

export default function BlogAndUpdatesTop() {
  const editor = useRef(null);
  const { data, loading, error, refetch } = useGetData("blogandupdatestop");
  const { patchData, load: patchLoading } = usePatchData();
  const { postData, load: postLoading } = usePostData();

  const [showForm, setShowForm] = useState(false);
  const [showFullDescription, setShowFullDescription] = useState(false);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error.message}</p>;

  const handleSubmit = async (values, { resetForm }) => {
    try {
      const blogItem = data && data.length > 0 ? data[0] : null;

      if (!blogItem && !values.title) {
        toast.error("Please fill all required fields");
        return;
      }

      const payload = {
        subtitle: values.subtitle,
        title: values.title,
        description: values.description,
      };

      if (blogItem) {
        await patchData(`blogandupdatestop/${blogItem.id}`, payload);
        toast.success("Updated successfully!");
      } else {
        await postData("blogandupdatestop", payload);
        toast.success("Created successfully!");
        resetForm();
      }

      setShowForm(false);
      await refetch();
    } catch (err) {
      console.error("Submit error:", err);

      if (err.response) {
        if (err.response.status === 400) {
          toast.error("Bad request - check your data format");
        } else if (err.response.status === 404) {
          toast.error("Endpoint not found");
        } else if (err.response.status === 500) {
          toast.error("Server error - please try again later");
        } else {
          toast.error(
            `Error ${err.response.status}: ${
              err.response.data?.message || "Unknown error"
            }`
          );
        }
      } else if (err.request) {
        toast.error("No response from server - check your connection");
      } else {
        toast.error(err.message || "Operation failed!");
      }
    }
  };

  const formFields = [
    { name: "title", label: "Title", type: "text" },
    { name: "subtitle", label: "Subtitle", type: "text" },
  ];

  const blogItem = data && data.length > 0 ? data[0] : null;

  const truncateDescription = (htmlContent, maxLength = 100) => {
    if (!htmlContent) return "";

    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = htmlContent;
    const text = tempDiv.textContent || tempDiv.innerText || "";

    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  return (
    <div className="w-full py-10">
      <div className="flex gap-10">
        <div className="w-[25%]">
          <h3 className="text-base font-semibold underline mb-2">
            Blogs & Updates Top Section
          </h3>
          <p className="text-sm text-gray-600">
            Update the title, subtitle, and description for the Blogs and
            Updates Top section.
          </p>
        </div>

        <div className="w-[75%]">
          <div className="w-full bg-white rounded-xl shadow-xl p-6 flex flex-col gap-6">
            {/* Display current data when not editing */}
            {blogItem && !showForm && (
              <div className="space-y-6">
                <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">
                        Title
                      </label>
                      <p className="text-lg font-bold text-gray-800 mt-1">
                        {blogItem.title}
                      </p>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-500">
                        Subtitle
                      </label>
                      <p className="text-gray-700 mt-1">{blogItem.subtitle}</p>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-500">
                        Description
                      </label>
                      <div className="text-gray-700 mt-1">
                        {showFullDescription ? (
                          <div
                            className="prose max-w-none"
                            dangerouslySetInnerHTML={{
                              __html: blogItem.description,
                            }}
                          />
                        ) : (
                          <p className="line-clamp-1">
                            {truncateDescription(blogItem.description)}
                          </p>
                        )}
                        {blogItem.description &&
                          truncateDescription(blogItem.description).endsWith(
                            "..."
                          ) && (
                            <button
                              onClick={() =>
                                setShowFullDescription(!showFullDescription)
                              }
                              className="text-blue-600 hover:text-blue-800 text-sm mt-2 font-medium"
                            >
                              {showFullDescription ? "Show Less" : "Show More"}
                            </button>
                          )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowForm(true)}
                    className="bg-red-600 hover:bg-red-700 transition text-white text-sm font-semibold py-2.5 px-6 rounded-full"
                  >
                    Update Blog Section
                  </button>
                </div>
              </div>
            )}

            {!blogItem && !showForm && (
              <div className="text-center py-8">
                <p className="text-gray-500 mb-4">No blog data found.</p>
                <button
                  onClick={() => setShowForm(true)}
                  className="bg-red-600 hover:bg-red-700 transition text-white text-sm font-semibold py-2.5 px-6 rounded-full"
                >
                  Create Blog Section
                </button>
              </div>
            )}

            {/* Show form when creating or editing */}
            {showForm && (
              <Formik
                enableReinitialize
                initialValues={{
                  title: blogItem?.title || "",
                  subtitle: blogItem?.subtitle || "",
                  description: blogItem?.description || "",
                }}
                validationSchema={validationSchema}
                onSubmit={handleSubmit}
              >
                {({ handleSubmit, setFieldValue, values, isSubmitting }) => (
                  <Form onSubmit={handleSubmit} className="flex flex-col gap-6">
                    {formFields.map((field, i) => (
                      <div key={i} className="flex flex-col gap-1">
                        <label className="text-sm font-medium text-gray-700">
                          {field.label} *
                        </label>
                        <Field
                          name={field.name}
                          type={field.type}
                          placeholder={`Enter ${field.label.toLowerCase()}`}
                          className="border border-gray-300 px-4 py-2 rounded-md outline-0 focus:ring-2 focus:ring-red-500 focus:border-transparent"
                        />
                        <ErrorMessage
                          name={field.name}
                          component="div"
                          className="text-red-500 text-sm mt-1"
                        />
                      </div>
                    ))}

                    <div className="flex flex-col gap-1">
                      <label className="text-sm font-medium text-gray-700">
                        Description *
                      </label>
                      <JoditEditor
                        ref={editor}
                        value={values.description}
                        onBlur={(newContent) => {
                          setFieldValue("description", newContent);
                        }}
                        config={{
                          readonly: false,
                          placeholder: "Enter description...",
                          height: 300,
                          buttons: [
                            "bold",
                            "italic",
                            "underline",
                            "strikethrough",
                            "|",
                            "ul",
                            "ol",
                            "|",
                            "font",
                            "fontsize",
                            "brush",
                            "|",
                            "align",
                            "|",
                            "undo",
                            "redo",
                          ],
                        }}
                      />
                      <ErrorMessage
                        name="description"
                        component="div"
                        className="text-red-500 text-sm mt-1"
                      />
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="submit"
                        disabled={patchLoading || postLoading || isSubmitting}
                        className="bg-red-600 hover:bg-red-700 transition text-white text-sm font-semibold py-2.5 px-10 rounded-full disabled:bg-gray-400 disabled:cursor-not-allowed"
                      >
                        {patchLoading || postLoading || isSubmitting
                          ? "Saving..."
                          : blogItem
                          ? "Update Blog Section"
                          : "Create Blog Section"}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setShowForm(false);
                          setShowFullDescription(false);
                        }}
                        className="bg-gray-400 hover:bg-gray-500 transition text-white text-sm font-semibold py-2.5 px-6 rounded-full"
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
