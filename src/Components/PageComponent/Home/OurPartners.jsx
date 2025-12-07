import React, { useState } from "react";
import { Field, Form, Formik, ErrorMessage } from "formik";
import * as Yup from "yup";
import toast from "react-hot-toast";
import useGetData from "../../../lib/GetDatas";
import usePatchData from "../../../lib/PatchData";

const validationSchema = Yup.object({
  subtitle: Yup.string()
    .required("Subtitle is required")
    .min(2, "Subtitle must be at least 2 characters")
    .max(200, "Subtitle must not exceed 200 characters"),
  title: Yup.string()
    .required("Title is required")
    .min(2, "Title must be at least 2 characters")
    .max(100, "Title must not exceed 100 characters"),
  description: Yup.string()
    .required("Description is required")
    .min(10, "Description must be at least 10 characters"),
});

function TruncatedDescription({ text }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="mt-1">
      <p
        className={`text-gray-700 whitespace-pre-line transition-all duration-300 ${
          expanded ? "" : "line-clamp-2 overflow-hidden"
        }`}
      >
        {text}
      </p>
      {text?.length > 120 && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-red-600 text-sm font-medium mt-2 focus:outline-none"
        >
          {expanded ? "Show Less" : "Show More"}
        </button>
      )}
    </div>
  );
}

export default function OurPartners() {
  const { data, loading, error, refetch } = useGetData("ourpartners");
  const { patchData, load: patchLoading } = usePatchData();
  const [showUpdateForm, setShowUpdateForm] = useState(false);

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error.message}</p>;

  const partnersItem = data && data.length > 0 ? data[0] : null;

  const handleUpdate = async (values, { resetForm }) => {
    if (!partnersItem) {
      toast.error("No partners data found to update!");
      return;
    }

    try {
      const payload = {
        subtitle: values.subtitle,
        title: values.title,
        description: values.description,
      };

      await patchData(`ourpartners/${partnersItem.id}`, payload);

      toast.success("Updated successfully!");
      setShowUpdateForm(false);
      refetch();
      resetForm();
    } catch (err) {
      console.error("Update error:", err);
      toast.error("Update failed!");
    }
  };

  const formFields = [
    { name: "subtitle", label: "Subtitle", type: "text" },
    { name: "title", label: "Title", type: "text" },
  ];

  return (
    <div className="w-full py-10">
      <div className="flex gap-10">
        <div className="w-[25%]">
          <h3 className="text-base font-semibold underline mb-2">
            Partners Section
          </h3>
          <p className="text-sm text-gray-600">
            Update partners section content including subtitle, title, and
            description.
          </p>
        </div>

        <div className="w-[75%]">
          <div className="w-full bg-white rounded-xl shadow-xl p-6 flex flex-col gap-6">
            {!partnersItem ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No partners data found.</p>
                <p className="text-sm text-gray-400 mt-2">
                  Contact admin to create initial partners entry.
                </p>
              </div>
            ) : showUpdateForm ? (
              <Formik
                enableReinitialize
                initialValues={{
                  subtitle: partnersItem?.subtitle || "",
                  title: partnersItem?.title || "",
                  description: partnersItem?.description || "",
                }}
                validationSchema={validationSchema}
                onSubmit={handleUpdate}
              >
                {({ handleSubmit, resetForm }) => (
                  <Form onSubmit={handleSubmit} className="flex flex-col gap-6">
                    {formFields.map((field, i) => (
                      <div key={i} className="flex flex-col gap-1">
                        <label className="text-sm capitalize font-medium text-gray-700">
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
                          className="text-red-500 text-sm"
                        />
                      </div>
                    ))}

                    <div className="flex flex-col gap-1">
                      <label className="text-sm font-medium text-gray-700">
                        Description *
                      </label>
                      <Field
                        as="textarea"
                        name="description"
                        placeholder="Enter description"
                        rows={4}
                        className="border border-gray-300 px-4 py-2 rounded-md outline-0 resize-vertical focus:border-red-500 focus:ring-1 focus:ring-red-500"
                      />
                      <ErrorMessage
                        name="description"
                        component="div"
                        className="text-red-500 text-sm"
                      />
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="submit"
                        disabled={patchLoading}
                        className="bg-red-600 hover:bg-red-700 transition text-white text-sm font-semibold py-2.5 px-10 rounded-full disabled:bg-gray-400 disabled:cursor-not-allowed"
                      >
                        {patchLoading ? "Updating..." : "Update"}
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowUpdateForm(false)}
                        className="bg-gray-400 hover:bg-gray-500 transition text-white text-sm font-semibold py-2.5 px-6 rounded-full"
                      >
                        Cancel
                      </button>
                    </div>
                  </Form>
                )}
              </Formik>
            ) : (
              <div className="space-y-6">
                <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">
                        Subtitle
                      </label>
                      <p className="text-red-600 font-medium mt-1">
                        {partnersItem.subtitle}
                      </p>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-500">
                        Title
                      </label>
                      <p className="text-lg font-bold text-gray-800 mt-1">
                        {partnersItem.title}
                      </p>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-500">
                        Description
                      </label>
                      <TruncatedDescription text={partnersItem.description} />
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setShowUpdateForm(true)}
                  className="bg-red-600 hover:bg-red-700 transition text-white text-sm font-semibold py-2.5 px-6 rounded-full"
                >
                  Update Partners Section
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
