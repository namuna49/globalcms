import React, { useState, useRef } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import { BsImages } from "react-icons/bs";
import toast from "react-hot-toast";
import axios from "axios";
import useGetData from "../../../lib/GetDatas";
import usePatchData from "../../../lib/PatchData";
import usePostData from "../../../lib/PostData";

const schema = Yup.object().shape({
  page: Yup.string().required("Page is required"),
  title: Yup.string().required("Title is required"),
  subtitle: Yup.string().required("Subtitle is required"),
  topimage: Yup.mixed().required("Top image is required"),
});

export default function TopHeroSection() {
  const page = "about";
  const editor = useRef(null);
  const { data, loading, error, refetch } = useGetData(
    `top-herosection/pages/${page}`
  );
  const { patch: patchData, load: patchLoading } = usePatchData();
  const { post: postData, load: postLoading } = usePostData();

  const topHero = data && data.length > 0 ? data[0] : null;
  const [showForm, setShowForm] = useState(topHero ? true : false);

  const handleFileUpload = async (file, setFieldValue) => {
    if (!file) return;
    const formData = new FormData();
    formData.append("images", file);

    try {
      const res = await axios.post(
        "https://sitebackend.aayamglobal.com/fileupload/",
        formData
      );
      const uploaded = res.data.fileupload;
      setFieldValue("topimage", uploaded?.id);
      setFieldValue("imageUrl", uploaded?.imageurl);
      toast.success("Image uploaded successfully!");
    } catch {
      toast.error("Image upload failed!");
    }
  };

  const handleSubmit = async (values, { resetForm }) => {
    if (!values.topimage) {
      toast.error("Please upload an image before saving.");
      return;
    }
    const payload = {
      page: values.page,
      title: values.title,
      subtitle: values.subtitle,
      topimage: values.topimage,
    };

    try {
      if (topHero) {
        await patchData(`top-herosection/page/${values.page}`, payload, () => {
          toast.success("Top Hero Section updated!");
          refetch();
        });
      } else {
        await postData("top-herosection", payload, () => {
          toast.success("Top Hero Section created!");
          refetch();
          setShowForm(true);
        });
      }
      resetForm();
    } catch (err) {
      console.error(err);
      toast.error("Action failed!");
    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-500">Error: {error.message}</p>;

  return (
    <div className="w-full py-10">
      <div className="flex gap-10">
        <div className="w-[25%]">
          <h3 className="text-base font-semibold underline mb-2">
            Top Hero Section
          </h3>
          <p className="text-sm text-gray-600">
            Manage top hero section — update page, title, subtitle, and image.
          </p>
        </div>

        <div className="w-[75%]">
          <div className="w-full bg-white rounded-xl shadow-xl p-6 flex flex-col gap-6">
            {!topHero && !showForm ? (
              <div className="text-center py-8 text-gray-500">
                <p>No data found.</p>
                <button
                  onClick={() => setShowForm(true)}
                  className="bg-red-600 hover:bg-red-700 transition-colors text-white text-sm font-semibold py-2.5 px-6 rounded-full mt-4"
                >
                  Create Top Hero Section
                </button>
              </div>
            ) : (
              <Formik
                enableReinitialize
                initialValues={{
                  page: topHero?.page || page,
                  title: topHero?.title || "",
                  subtitle: topHero?.subtitle || "",
                  topimage: topHero?.topimage?.id || "",
                  imageUrl: topHero?.topimage?.imageurl || "",
                }}
                validationSchema={schema}
                onSubmit={handleSubmit}
              >
                {({ values, setFieldValue, handleSubmit }) => (
                  <Form className="flex flex-col gap-6" onSubmit={handleSubmit}>
                    <div className="flex flex-col gap-1">
                      <label className="text-sm font-medium text-gray-700">
                        Top Image *
                      </label>
                      <label
                        htmlFor="top-image"
                        className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-6 cursor-pointer hover:border-red-500 transition-colors bg-gray-50 min-h-[130px]"
                      >
                        {values.imageUrl ? (
                          <img
                            src={values.imageUrl}
                            alt="Top Hero"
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
                        id="top-image"
                        className="hidden"
                        onChange={(e) =>
                          handleFileUpload(e.target.files[0], setFieldValue)
                        }
                      />
                      <ErrorMessage
                        name="topimage"
                        component="div"
                        className="text-red-500 text-sm mt-1"
                      />
                    </div>

                    {showForm && (
                      <>
                        <div className="flex flex-col gap-1">
                          <label className="text-sm font-medium text-gray-700">
                            Page *
                          </label>
                          <Field
                            name="page"
                            type="text"
                            placeholder="Enter page"
                            className="border border-gray-300 px-4 py-2 rounded-md outline-0 focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-colors"
                            readOnly
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-sm font-medium text-gray-700">
                            Title *
                          </label>
                          <Field
                            name="title"
                            type="text"
                            placeholder="Enter title"
                            className="border border-gray-300 px-4 py-2 rounded-md outline-0 focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-colors"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-sm font-medium text-gray-700">
                            Subtitle *
                          </label>
                          <Field
                            name="subtitle"
                            type="text"
                            placeholder="Enter subtitle"
                            className="border border-gray-300 px-4 py-2 rounded-md outline-0 focus:border-red-500 focus:ring-1 focus:ring-red-500 transition-colors"
                          />
                        </div>
                      </>
                    )}

                    <div className="flex gap-3 pt-2">
                      {!showForm && (
                        <button
                          type="button"
                          onClick={() => setShowForm(true)}
                          className="bg-red-600 hover:bg-red-700 transition-colors text-white text-sm font-semibold py-2.5 px-6 rounded-full"
                        >
                          Update Top Hero Section
                        </button>
                      )}
                      {showForm && (
                        <>
                          <button
                            type="submit"
                            disabled={patchLoading || postLoading}
                            className="bg-red-600 hover:bg-red-700 transition-colors text-white text-sm font-semibold py-2.5 px-10 rounded-full disabled:bg-gray-400 disabled:cursor-not-allowed"
                          >
                            {patchLoading || postLoading
                              ? "Saving..."
                              : "Save Changes"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowForm(false)}
                            className="bg-gray-400 hover:bg-gray-500 transition-colors text-white text-sm font-semibold py-2.5 px-6 rounded-full"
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
