import React, { useState } from "react";
import toast from "react-hot-toast";
import useGetData from "../../../lib/GetDatas";
import useDeleteData from "../../../lib/DeleteData";
import {
  MdDelete,
  MdPerson,
  MdEmail,
  MdCalendarToday,
  MdVisibility,
  MdShare,
  MdSearch,
} from "react-icons/md";
import InqueryView from "./InqueryView";

export default function InquerySectionTable() {
  const { data, loading, error, refetch } = useGetData("inquirysection");
  const { deleteData, loading: deleting } = useDeleteData();

  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [viewMode, setViewMode] = useState("table");
  const [searchTerm, setSearchTerm] = useState("");

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            Error Loading Data
          </h3>
          <p className="text-gray-600">{error.message}</p>
        </div>
      </div>
    );
  }

  const inquiriesData = Array.isArray(data) ? data : [];

  const filteredInquiries = inquiriesData.filter(
    (inquiry) =>
      inquiry.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inquiry.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inquiry.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      inquiry.message?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this inquiry?")) {
      return;
    }

    try {
      await deleteData(`inquirysection/${id}`);
      toast.success("Inquiry deleted successfully!");
      refetch();
    } catch (err) {
      toast.error("Delete failed!");
    }
  };

  const handleViewDetails = (inquiry) => {
    setSelectedInquiry(inquiry);
    setViewMode("detail");
  };

  const handleBackToTable = () => {
    setSelectedInquiry(null);
    setViewMode("table");
  };

  const handleShare = async (inquiry) => {
    const shareText = `Inquiry from ${inquiry.name} (${inquiry.email}): ${
      inquiry.subject
    } - ${inquiry.message.substring(0, 100)}...`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `Inquiry from ${inquiry.name}`,
          text: shareText,
        });
      } catch (err) {
        console.log("Error sharing:", err);
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareText);
        toast.success("Inquiry details copied to clipboard!");
      } catch (err) {
        console.log("Error copying to clipboard:", err);
        alert(shareText);
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const truncateText = (text, length = 50) => {
    if (!text) return "No content";
    return text.length > length ? text.substring(0, length) + "..." : text;
  };

  return (
    <div className="min-h-screen bg-gray-50/30 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Inquiry Management
          </h1>
          <p className="text-gray-600">
            Manage and respond to customer inquiries
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {inquiriesData.length}
                </p>
                <p className="text-sm font-medium text-gray-600">
                  Total Inquiries
                </p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <MdPerson className="text-red-600 text-xl" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {new Set(inquiriesData.map((inq) => inq.email)).size}
                </p>
                <p className="text-sm font-medium text-gray-600">
                  Unique Contacts
                </p>
              </div>
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                <MdEmail className="text-red-600 text-xl" />
              </div>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200 bg-white">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  All Inquiries
                </h2>
                <p className="text-sm text-gray-600 mt-1">
                  {filteredInquiries.length} of {inquiriesData.length} inquiries
                </p>
              </div>

              <div className="relative w-full sm:w-64">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MdSearch className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  placeholder="Search inquiries..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 bg-gray-50/50"
                />
              </div>
            </div>
          </div>

          {/* Detail View */}
          {viewMode === "detail" && selectedInquiry ? (
            <div className="p-6">
              <InqueryView
                inquiry={selectedInquiry}
                onBack={handleBackToTable}
                onDelete={handleDelete}
                deleting={deleting}
              />
            </div>
          ) : (
            /* Table View */
            <div className="p-6">
              {filteredInquiries.length > 0 ? (
                <div className="overflow-hidden rounded-lg border border-gray-200">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50/80">
                        <tr>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                            Contact
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                            Subject & Message
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredInquiries.map((inquiry) => (
                          <tr
                            key={inquiry.id}
                            className="hover:bg-red-50/30 transition-colors duration-150 group"
                          >
                            <td className="px-6 py-4">
                              <div className="flex items-start space-x-3">
                                <div className="flex-shrink-0">
                                  <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center shadow-sm">
                                    <span className="text-white text-sm font-semibold">
                                      {inquiry.name?.charAt(0)?.toUpperCase() ||
                                        "U"}
                                    </span>
                                  </div>
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-semibold text-gray-900 truncate">
                                    {inquiry.name || "Unknown"}
                                  </p>
                                  <a
                                    href={`mailto:${inquiry.email}`}
                                    className="text-sm text-red-600 hover:text-red-800 truncate block mt-1"
                                  >
                                    {inquiry.email || "No email"}
                                  </a>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="max-w-xs">
                                <p className="text-sm font-medium text-gray-900 line-clamp-1">
                                  {truncateText(inquiry.subject, 60)}
                                </p>
                                <p className="text-sm text-gray-500 line-clamp-2 mt-1">
                                  {truncateText(inquiry.message, 80)}
                                </p>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {formatDate(
                                  inquiry.createdAt || inquiry.updatedAt
                                )}
                              </div>
                              <div className="text-xs text-gray-500">
                                {formatTime(
                                  inquiry.createdAt || inquiry.updatedAt
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleViewDetails(inquiry)}
                                  className="inline-flex items-center p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 group"
                                  title="View Details"
                                >
                                  <MdVisibility className="w-4 h-4" />
                                </button>

                                <button
                                  onClick={() => handleShare(inquiry)}
                                  className="inline-flex items-center p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 group"
                                  title="Share Inquiry"
                                >
                                  <MdShare className="w-4 h-4" />
                                </button>

                                <button
                                  onClick={() => handleDelete(inquiry.id)}
                                  disabled={deleting}
                                  className="inline-flex items-center p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 group disabled:opacity-50 disabled:cursor-not-allowed"
                                  title="Delete Inquiry"
                                >
                                  <MdDelete className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-4xl">📝</span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {searchTerm ? "No matching inquiries" : "No inquiries yet"}
                  </h3>
                  <p className="text-gray-600 max-w-md mx-auto">
                    {searchTerm
                      ? "Try adjusting your search terms to find what you're looking for."
                      : "Customer inquiries will appear here once they start coming in."}
                  </p>
                  {searchTerm && (
                    <button
                      onClick={() => setSearchTerm("")}
                      className="mt-4 text-red-600 hover:text-red-700 font-medium"
                    >
                      Clear search
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
