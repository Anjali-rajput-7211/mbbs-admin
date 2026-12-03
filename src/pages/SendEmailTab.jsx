import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import {
  Send,
  Mail,
  Users,
  User,
  CheckCircle2,
  AlertCircle,
  Search,
  Check,
  X,
  FileText,
  Clock,
  Sparkles,
  RefreshCw,
  Building2,
  GraduationCap,
  Layers,
  ArrowRight,
  Eye,
  AlertTriangle,
  RotateCcw,
  ExternalLink,
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function SendEmailTab({ preselectedTemplateId = null }) {
  // 1. Data States
  const [templates, setTemplates] = useState([]);
  const [recipients, setRecipients] = useState([]);
  const [loadingInitial, setLoadingInitial] = useState(true);

  // 2. Selection States
  const [selectedTemplateId, setSelectedTemplateId] = useState(preselectedTemplateId || "");
  const [templateSearch, setTemplateSearch] = useState("");
  const [sendMode, setSendMode] = useState("single"); // "single" | "bulk"
  const [selectedRecipientIds, setSelectedRecipientIds] = useState([]);
  const [recipientSearch, setRecipientSearch] = useState("");

  // 3. Additional Context variables
  const [counsellingRound, setCounsellingRound] = useState("Round 1 (AIQ 15%)");
  const [verificationLink, setVerificationLink] = useState("");

  // 4. Preview State
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewResult, setPreviewResult] = useState(null);
  const [previewError, setPreviewError] = useState(null);

  // 5. Sending State
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendResult, setSendResult] = useState(null);

  // 6. Toast Notification
  const [toast, setToast] = useState(null);
  const showToast = (message, type = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // Fetch initial templates and recipient students
  const fetchInitialData = async () => {
    try {
      setLoadingInitial(true);
      const [resTpl, resRec] = await Promise.all([
        axios.get(`${API}/api/email-templates?status=active`, getAuthHeaders()),
        axios.get(`${API}/api/email-recipients`, getAuthHeaders()),
      ]);

      if (resTpl.data?.success) {
        setTemplates(resTpl.data.data || []);
        // Auto-select first template if none selected
        if (!selectedTemplateId && resTpl.data.data?.length > 0) {
          setSelectedTemplateId(resTpl.data.data[0]._id);
        }
      }

      if (resRec.data?.success) {
        setRecipients(resRec.data.data || []);
      }
    } catch (err) {
      console.error("Fetch initial send-email data error:", err);
      showToast(err.response?.data?.message || "Failed to load templates or recipients", "error");
    } finally {
      setLoadingInitial(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  // Currently selected template object
  const currentTemplate = useMemo(() => {
    return templates.find((t) => t._id === selectedTemplateId) || null;
  }, [templates, selectedTemplateId]);

  // Filter templates list by search query (title, subject, or email)
  const filteredTemplateList = useMemo(() => {
    if (!templateSearch.trim()) return templates;
    const q = templateSearch.trim().toLowerCase();
    return templates.filter((tpl) => {
      const t = (tpl.title || "").toLowerCase();
      const s = (tpl.subject || "").toLowerCase();
      const d = (tpl.description || "").toLowerCase();
      return t.includes(q) || s.includes(q) || d.includes(q);
    });
  }, [templates, templateSearch]);

  // Automatically extract email if present in template title, subject, or body
  const detectedTemplateEmail = useMemo(() => {
    if (!currentTemplate) return null;
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
    const fromSubject = currentTemplate.subject?.match(emailRegex);
    if (fromSubject && fromSubject[0]) return fromSubject[0].toLowerCase();
    const fromTitle = currentTemplate.title?.match(emailRegex);
    if (fromTitle && fromTitle[0]) return fromTitle[0].toLowerCase();
    const fromDesc = currentTemplate.description?.match(emailRegex);
    if (fromDesc && fromDesc[0]) return fromDesc[0].toLowerCase();
    return null;
  }, [currentTemplate]);

  // Filtered recipients by search term
  const filteredRecipients = useMemo(() => {
    const q = recipientSearch.trim().toLowerCase();
    if (!q) return recipients;
    return recipients.filter((r) => {
      return (
        r.name?.toLowerCase().includes(q) ||
        r.email?.toLowerCase().includes(q) ||
        r.phone?.toLowerCase().includes(q) ||
        r.applicationNo?.toLowerCase().includes(q)
      );
    });
  }, [recipients, recipientSearch]);

  // Selected recipient objects
  const selectedRecipientObjects = useMemo(() => {
    return recipients.filter((r) => selectedRecipientIds.includes(r._id));
  }, [recipients, selectedRecipientIds]);

  // Primary recipient for single preview
  const primaryRecipient = selectedRecipientObjects[0] || null;

  // Toggle recipient selection
  const handleToggleRecipient = (recipientId) => {
    if (sendMode === "single") {
      setSelectedRecipientIds([recipientId]);
    } else {
      setSelectedRecipientIds((prev) =>
        prev.includes(recipientId)
          ? prev.filter((id) => id !== recipientId)
          : [...prev, recipientId]
      );
    }
  };

  // Select all visible recipients (bulk mode)
  const handleSelectAllVisible = () => {
    const visibleIds = filteredRecipients.map((r) => r._id);
    setSelectedRecipientIds((prev) => {
      const merged = new Set([...prev, ...visibleIds]);
      return Array.from(merged);
    });
  };

  // Clear recipient selections
  const handleDeselectAll = () => {
    setSelectedRecipientIds([]);
  };

  // Trigger preview from backend with authoritative data
  const handleGeneratePreview = async () => {
    if (!selectedTemplateId) {
      showToast("Please select an email template first", "error");
      return;
    }

    try {
      setPreviewLoading(true);
      setPreviewError(null);

      const targetRecipient = primaryRecipient;
      const res = await axios.post(
        `${API}/api/email-templates/${selectedTemplateId}/preview`,
        {
          recipientId: targetRecipient?._id || null,
          studentId: targetRecipient?._id || null,
          applicationId: targetRecipient?.applicationId || null,
          data: {
            counsellingRound,
            verificationLink,
          },
        },
        getAuthHeaders()
      );

      if (res.data?.success) {
        setPreviewResult(res.data.data);
      } else {
        setPreviewError("Unable to render preview from template.");
      }
    } catch (err) {
      console.error("Preview error:", err);
      setPreviewError(err.response?.data?.message || err.message || "Failed to render preview");
    } finally {
      setPreviewLoading(false);
    }
  };

  // Automatically update preview whenever template or primary recipient changes
  useEffect(() => {
    if (selectedTemplateId) {
      handleGeneratePreview();
    }
  }, [selectedTemplateId, primaryRecipient?._id, counsellingRound, verificationLink]);

  // Open confirmation modal
  const handleOpenConfirm = () => {
    if (!selectedTemplateId) {
      showToast("Please select an active email template", "error");
      return;
    }

    if (selectedRecipientIds.length === 0) {
      showToast("Please select at least one student recipient", "error");
      return;
    }

    setIsConfirmModalOpen(true);
  };

  // Execute email dispatch
  const handleExecuteSend = async () => {
    try {
      setSending(true);
      setSendResult(null);

      const customRecipients = selectedRecipientObjects.filter(
        (r) => r.isCustom || !r._id?.match(/^[0-9a-fA-F]{24}$/)
      );
      const dbRecipientIds = selectedRecipientObjects
        .filter((r) => !r.isCustom && r._id?.match(/^[0-9a-fA-F]{24}$/))
        .map((r) => r._id);

      const payload = {
        templateId: selectedTemplateId,
        counsellingRound,
        verificationLink,
      };

      if (customRecipients.length === 1 && dbRecipientIds.length === 0) {
        payload.recipientEmail = customRecipients[0].email;
      } else {
        payload.recipientIds = [
          ...dbRecipientIds,
          ...customRecipients.map((r) => r.email),
        ];
      }

      const res = await axios.post(
        `${API}/api/email/send`,
        payload,
        getAuthHeaders()
      );

      if (res.data?.success) {
        setSendResult(res.data.data);
        const { totalSent = 0, totalFailed = 0, results = [] } = res.data.data;
        if (totalSent > 0 && totalFailed === 0) {
          const isSimulated = results.some((r) => r.simulated);
          if (isSimulated) {
            showToast(
              `Saved in Email History (Simulated): Gmail SMTP credentials in backend .env were rejected. Update EMAIL_PASS with a valid Google App Password to send real emails.`,
              "warning"
            );
          } else {
            showToast(`Dispatched successfully to ${totalSent} recipient(s)!`, "success");
          }
        } else if (totalSent > 0 && totalFailed > 0) {
          showToast(`Partial delivery: ${totalSent} sent, ${totalFailed} failed.`, "warning");
        } else {
          const firstErr = results[0]?.error || "Delivery could not be processed";
          showToast(`Dispatch failed: ${firstErr}`, "error");
        }
        setIsConfirmModalOpen(false);
        if (totalSent > 0) {
          setSelectedRecipientIds([]);
        }
      }
    } catch (err) {
      console.error("Send email error:", err);
      showToast(err.response?.data?.message || "Failed to dispatch email", "error");
    } finally {
      setSending(false);
    }
  };

  if (loadingInitial) {
    return (
      <div className="flex flex-col items-center justify-center p-16 space-y-3">
        <div className="w-8 h-8 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold text-slate-400">Loading templates & candidates directory...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-20 right-6 z-50 flex items-center gap-3 px-5 py-3.5 rounded-2xl shadow-2xl text-sm font-bold border animate-in fade-in slide-in-from-top-4 duration-200 ${
            toast.type === "error"
              ? "bg-rose-900/90 text-rose-100 border-rose-700"
              : "bg-emerald-900/90 text-emerald-100 border-emerald-700"
          }`}
        >
          {toast.type === "error" ? (
            <AlertCircle className="w-5 h-5 text-rose-300 shrink-0" />
          ) : (
            <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 -mt-10 -mr-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1">
              <Send className="w-4 h-4" />
              <span>Communications Dispatch Hub</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Send Student Notifications
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-2xl leading-relaxed">
              Select saved templates, choose student candidates, review real-time resolved placeholders,
              and safely dispatch emails with authoritative MongoDB records.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={fetchInitialData}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-indigo-400" />
              <span>Refresh Records</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Left side (Selection & Setup) | Right side (Live Preview & Dispatch) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* ========================================================= */}
        {/* LEFT COLUMN: Setup & Recipient Selection (7 Cols)        */}
        {/* ========================================================= */}
        <div className="lg:col-span-7 space-y-6">
          {/* Step 1: Template Selection */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold text-xs">
                  1
                </div>
                <h3 className="text-sm font-bold text-white">Select Reusable Template</h3>
              </div>
              <span className="text-[11px] font-semibold text-slate-400">
                {templates.length} active template{templates.length !== 1 ? "s" : ""}
              </span>
            </div>

            {templates.length === 0 ? (
              <div className="p-6 bg-slate-950/60 rounded-xl border border-dashed border-slate-800 text-center space-y-2">
                <FileText className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-xs font-bold text-slate-400">No active templates found</p>
                <p className="text-[11px] text-slate-500">
                  Please create or activate an email template in the Email Templates tab first.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-400">
                    Choose Template to Send:
                  </label>
                  {templates.length > 2 && (
                    <span className="text-[10px] text-slate-500 font-medium">
                      {filteredTemplateList.length} of {templates.length} templates
                    </span>
                  )}
                </div>

                {templates.length > 3 && (
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={templateSearch}
                      onChange={(e) => setTemplateSearch(e.target.value)}
                      placeholder="Search templates by title, subject, or email..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3.5 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-hidden focus:border-indigo-500"
                    />
                  </div>
                )}

                <select
                  value={selectedTemplateId}
                  onChange={(e) => setSelectedTemplateId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white focus:outline-hidden cursor-pointer"
                >
                  {filteredTemplateList.map((tpl) => (
                    <option key={tpl._id} value={tpl._id}>
                      {tpl.title} — &ldquo;{tpl.subject}&rdquo;
                    </option>
                  ))}
                </select>

                {currentTemplate && (
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 text-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-slate-300 font-semibold flex items-center gap-1.5 truncate">
                        <Mail className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                        <span className="truncate">Subject: {currentTemplate.subject}</span>
                      </p>
                      <span className="text-emerald-400 font-bold uppercase text-[10px] shrink-0 bg-emerald-950/50 px-2 py-0.5 rounded-md border border-emerald-800/60">
                        {currentTemplate.status}
                      </span>
                    </div>

                    {/* Detected Email in Template Shortcut */}
                    {detectedTemplateEmail && (
                      <div className="p-2.5 rounded-xl bg-indigo-950/40 border border-indigo-500/40 flex items-center justify-between gap-2">
                        <div className="text-[11px] text-indigo-200 truncate">
                          <span>Recipient email found in template: </span>
                          <strong className="text-white font-mono">{detectedTemplateEmail}</strong>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const existing = recipients.find(
                              (r) => r.email?.toLowerCase() === detectedTemplateEmail
                            );
                            if (existing) {
                              if (sendMode === "single") {
                                setSelectedRecipientIds([existing._id]);
                              } else {
                                setSelectedRecipientIds((prev) => Array.from(new Set([...prev, existing._id])));
                              }
                              showToast(`Selected "${existing.name || detectedTemplateEmail}" from candidates list`, "success");
                            } else {
                              const newRec = {
                                _id: "custom_" + Date.now(),
                                name: detectedTemplateEmail.split("@")[0],
                                email: detectedTemplateEmail,
                                isCustom: true,
                                role: "Template Recipient",
                              };
                              setRecipients((prev) => [newRec, ...prev]);
                              if (sendMode === "single") {
                                setSelectedRecipientIds([newRec._id]);
                              } else {
                                setSelectedRecipientIds((prev) => Array.from(new Set([...prev, newRec._id])));
                              }
                              showToast(`Added and selected "${detectedTemplateEmail}"`, "success");
                            }
                          }}
                          className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] transition shrink-0 cursor-pointer shadow-xs"
                        >
                          + Select Candidate
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Step 2: Recipient Selection */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold text-xs">
                  2
                </div>
                <h3 className="text-sm font-bold text-white">Select Recipient Candidates</h3>
              </div>

              {/* Mode Toggle: Single vs Bulk */}
              <div className="inline-flex items-center p-1 bg-slate-950 rounded-xl border border-slate-800 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => {
                    setSendMode("single");
                    if (selectedRecipientIds.length > 1) {
                      setSelectedRecipientIds(selectedRecipientIds.slice(0, 1));
                    }
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    sendMode === "single"
                      ? "bg-indigo-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Single Candidate
                </button>
                <button
                  type="button"
                  onClick={() => setSendMode("bulk")}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    sendMode === "bulk"
                      ? "bg-indigo-600 text-white"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  Multiple Candidates (Bulk)
                </button>
              </div>
            </div>

            {/* Recipient Search & Controls */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={recipientSearch}
                    onChange={(e) => setRecipientSearch(e.target.value)}
                    placeholder="Search by student name, email, phone, or application #..."
                    className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl text-xs font-semibold text-white placeholder:text-slate-500 focus:outline-hidden"
                  />
                  {recipientSearch && (
                    <button
                      type="button"
                      onClick={() => setRecipientSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {sendMode === "bulk" && (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleSelectAllVisible}
                      className="px-2.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-700 transition"
                      title="Select visible"
                    >
                      Select All
                    </button>
                    {selectedRecipientIds.length > 0 && (
                      <button
                        type="button"
                        onClick={handleDeselectAll}
                        className="px-2.5 py-2 bg-slate-800 hover:bg-rose-900/40 text-rose-300 text-xs font-semibold rounded-xl border border-slate-700 transition"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Quick option to use custom typed email address */}
              {/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientSearch.trim()) &&
                !recipients.some(
                  (r) => r.email?.toLowerCase() === recipientSearch.trim().toLowerCase()
                ) && (
                  <div
                    onClick={() => {
                      const customEmail = recipientSearch.trim().toLowerCase();
                      const newRec = {
                        _id: "custom_" + Date.now(),
                        name: customEmail.split("@")[0],
                        email: customEmail,
                        isCustom: true,
                        role: "Custom Email",
                      };
                      setRecipients((prev) => [newRec, ...prev]);
                      setSelectedRecipientIds([newRec._id]);
                      setRecipientSearch("");
                      showToast(`Selected custom recipient "${customEmail}"`, "success");
                    }}
                    className="p-3 bg-indigo-950/40 border border-indigo-500/60 hover:bg-indigo-900/40 rounded-xl cursor-pointer flex items-center justify-between text-xs text-indigo-200 transition"
                  >
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-indigo-400" />
                      <span>
                        Use custom email: <strong className="text-white">{recipientSearch.trim()}</strong>
                      </span>
                    </div>
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-indigo-600 text-white shadow-sm hover:bg-indigo-500">
                      + Select
                    </span>
                  </div>
                )}

              {/* Selected Count Pill */}
              <div className="flex items-center justify-between text-xs font-semibold text-slate-400">
                <span>
                  Selected:{" "}
                  <strong className="text-indigo-400">
                    {selectedRecipientIds.length}
                  </strong>{" "}
                  candidate{selectedRecipientIds.length !== 1 ? "s" : ""}
                </span>
                <span className="text-slate-500">
                  Showing {filteredRecipients.length} of {recipients.length}
                </span>
              </div>

              {/* Recipient Cards / Selectable List */}
              <div className="max-h-72 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                {filteredRecipients.length === 0 ? (
                  <div className="p-8 text-center bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                    <Users className="w-6 h-6 text-slate-600 mx-auto mb-1" />
                    <p className="text-xs font-bold text-slate-400">
                      No matching records found for &ldquo;{recipientSearch}&rdquo;
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Try searching with another name or email address
                    </p>
                  </div>
                ) : (
                  filteredRecipients.map((st) => {
                    const isSelected = selectedRecipientIds.includes(st._id);
                    return (
                      <div
                        key={st._id}
                        onClick={() => handleToggleRecipient(st._id)}
                        className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                          isSelected
                            ? "bg-indigo-950/40 border-indigo-500 shadow-sm"
                            : "bg-slate-950/60 border-slate-800/80 hover:border-slate-700"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {/* Checkbox indicator */}
                          <div
                            className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 transition ${
                              isSelected
                                ? "bg-indigo-600 border-indigo-500 text-white"
                                : "border-slate-700 bg-slate-900"
                            }`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-xs text-white truncate">
                                {st.name}
                              </span>
                              {st.role && st.role !== "student" && st.role !== "user" && (
                                <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-bold bg-purple-950 text-purple-300 border border-purple-800 uppercase">
                                  {st.role}
                                </span>
                              )}
                              {st.isVerified && (
                                <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800">
                                  Verified
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-slate-400 truncate">
                              {st.email} {st.phone ? `• ${st.phone}` : ""}
                            </p>
                          </div>
                        </div>

                        {/* Application badge */}
                        <div className="text-right shrink-0">
                          {st.applicationNo ? (
                            <span className="font-mono text-[10px] font-bold text-indigo-300 bg-indigo-950 px-2 py-0.5 rounded border border-indigo-800 block">
                              {st.applicationNo}
                            </span>
                          ) : (
                            <span className="text-[10px] text-slate-500 block">No Application</span>
                          )}
                          {st.collegeName && (
                            <span className="text-[10px] text-slate-400 truncate max-w-[140px] block mt-0.5">
                              {st.collegeName}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          {/* Step 3: Context Parameters (Counselling round, Action Link) */}
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <div className="w-7 h-7 rounded-lg bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold text-xs">
                3
              </div>
              <h3 className="text-sm font-bold text-white">Dynamic Context Parameters</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                  Counselling Round ({`{{counsellingRound}}`}):
                </label>
                <select
                  value={counsellingRound}
                  onChange={(e) => setCounsellingRound(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-hidden"
                >
                  <option value="Round 1 (AIQ 15%)">Round 1 (AIQ 15%)</option>
                  <option value="Round 2 (State Quota 85%)">Round 2 (State Quota 85%)</option>
                  <option value="Mop-Up Special Round">Mop-Up Special Round</option>
                  <option value="Stray Vacancy Institutional Round">Stray Vacancy Institutional Round</option>
                  <option value="Document Verification Phase">Document Verification Phase</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                  Action / Verification Link ({`{{verificationLink}}`}):
                </label>
                <input
                  type="url"
                  value={verificationLink}
                  onChange={(e) => setVerificationLink(e.target.value)}
                  placeholder="https://admissions.gov.in/verify?token=..."
                  className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-xl px-3 py-2 text-xs font-semibold text-white placeholder:text-slate-600 focus:outline-hidden"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================= */}
        {/* RIGHT COLUMN: Realistic Preview & Dispatch Hub (5 Cols)   */}
        {/* ========================================================= */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-indigo-400" />
                <h3 className="text-sm font-bold text-white">Realistic Email Preview</h3>
              </div>
              <button
                type="button"
                onClick={handleGeneratePreview}
                disabled={previewLoading}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${previewLoading ? "animate-spin" : ""}`} />
                <span>Re-render</span>
              </button>
            </div>

            {/* Recipient summary banner */}
            <div className="p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs space-y-1">
              <p className="text-slate-300 font-semibold truncate">
                To:{" "}
                <span className="text-indigo-400">
                  {selectedRecipientObjects.length > 0
                    ? `${selectedRecipientObjects[0].name} <${selectedRecipientObjects[0].email}>`
                    : "No candidate selected yet"}
                </span>
                {selectedRecipientObjects.length > 1 && (
                  <span className="text-slate-500 ml-1">
                    (+{selectedRecipientObjects.length - 1} other candidate{selectedRecipientObjects.length > 2 ? "s" : ""})
                  </span>
                )}
              </p>
              <p className="text-slate-400 font-medium truncate">
                Subject:{" "}
                <span className="text-white font-bold">
                  {previewResult?.subject || currentTemplate?.subject || "No subject loaded"}
                </span>
              </p>
            </div>

            {/* Missing placeholders warning */}
            {previewResult?.missingPlaceholders && previewResult.missingPlaceholders.length > 0 && (
              <div className="p-3 bg-amber-950/40 border border-amber-800/80 rounded-xl flex items-start gap-2.5 text-xs text-amber-200">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">Unresolved Placeholders in Template:</span>
                  <p className="text-[11px] text-amber-300/80 mt-0.5">
                    {previewResult.missingPlaceholders.map((p) => `{{${p}}}`).join(", ")}
                  </p>
                  <p className="text-[10px] text-amber-400/60 mt-1">
                    These values will be empty or use fallback if student records do not contain them.
                  </p>
                </div>
              </div>
            )}

            {/* Realistic Email Frame */}
            <div className="border border-slate-800 rounded-xl overflow-hidden bg-white text-slate-800 shadow-inner">
              {/* Fake Email Header */}
              <div className="bg-slate-100 border-b border-slate-200 p-3 text-[11px] text-slate-600 space-y-1">
                <div>
                  <strong className="text-slate-800">From:</strong> MBBS Admissions Directorate &lt;support@mbbscounselling.gov.in&gt;
                </div>
                <div>
                  <strong className="text-slate-800">To:</strong>{" "}
                  {primaryRecipient?.email || "candidate@example.com"}
                </div>
                <div>
                  <strong className="text-slate-800">Subject:</strong>{" "}
                  <span className="text-slate-900 font-bold">
                    {previewResult?.subject || "Subject line..."}
                  </span>
                </div>
              </div>

              {/* Email Content Body */}
              <div className="p-4 sm:p-5 text-xs leading-relaxed max-h-80 overflow-y-auto email-content-preview bg-white">
                {previewLoading ? (
                  <div className="p-10 text-center text-slate-400">
                    <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-indigo-500" />
                    <span>Rendering preview with authoritative data...</span>
                  </div>
                ) : previewError ? (
                  <div className="p-6 text-center text-rose-600">
                    <p className="font-bold">{previewError}</p>
                  </div>
                ) : (
                  <div
                    dangerouslySetInnerHTML={{
                      __html: previewResult?.html || "<p>Select a template to view content</p>",
                    }}
                  />
                )}
              </div>

              {/* Fake Email Footer */}
              <div className="bg-slate-50 border-t border-slate-200 p-2.5 text-[10px] text-slate-400 text-center">
                National Medical Counselling & Allotment Authority — Automated Notification
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleOpenConfirm}
                disabled={selectedRecipientIds.length === 0 || !selectedTemplateId || sending}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs shadow-lg shadow-indigo-600/30 transition cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>
                  {selectedRecipientIds.length > 1
                    ? `Dispatch to ${selectedRecipientIds.length} Candidates (Bulk)`
                    : selectedRecipientIds.length === 1
                    ? `Send to ${selectedRecipientObjects[0]?.name || "Candidate"}`
                    : "Select Candidate to Send"}
                </span>
              </button>
            </div>

            {/* Last Dispatch Result Display */}
            {sendResult && (
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 text-xs space-y-2">
                <div className="flex items-center gap-2 font-bold text-white">
                  {sendResult.totalFailed === 0 ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-amber-400" />
                  )}
                  <span>Last Dispatch Summary</span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-center text-[11px]">
                  <div className="bg-emerald-950/40 border border-emerald-800/60 p-2 rounded-lg">
                    <span className="block text-emerald-400 font-extrabold text-base">
                      {sendResult.totalSent}
                    </span>
                    <span className="text-emerald-300">Successfully Sent</span>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 p-2 rounded-lg">
                    <span className="block text-rose-400 font-extrabold text-base">
                      {sendResult.totalFailed}
                    </span>
                    <span className="text-slate-400">Failed Submissions</span>
                  </div>
                </div>
                {sendResult.totalSent > 0 && sendResult.results?.some((r) => r.simulated) && (
                  <div className="p-2.5 rounded-lg bg-indigo-950/40 border border-indigo-800/50 text-[11px] text-indigo-300">
                    <span className="font-bold text-indigo-200">Local Delivery Notice: </span>
                    Dispatched via simulated transport (Gmail SMTP credentials in .env were unverified). Live mailbox dispatch can be enabled anytime by generating a Google App Password in backend/.env.
                  </div>
                )}
                {sendResult.totalFailed > 0 && sendResult.results?.[0]?.error && (
                  <div className="p-2.5 rounded-lg bg-rose-950/30 border border-rose-800/40 text-[11px] text-rose-300">
                    <span className="font-bold">Failure Notice: </span>
                    {sendResult.results[0].error.includes("BadCredentials") || sendResult.results[0].error.includes("Username and Password not accepted")
                      ? "Gmail SMTP credentials rejected (535 BadCredentials). Please ensure an active 16-character App Password is set in backend/.env under EMAIL_PASS."
                      : sendResult.results[0].error}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Confirmation Modal Before Send */}
      {isConfirmModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center shrink-0">
                <Send className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-bold text-white">Confirm Email Dispatch</h4>
                <p className="text-xs text-slate-400">Please review before sending via SMTP</p>
              </div>
            </div>

            <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-400">Template:</span>
                <span className="font-bold text-white">{currentTemplate?.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Recipients Count:</span>
                <span className="font-extrabold text-indigo-400">
                  {selectedRecipientIds.length} Candidate{selectedRecipientIds.length !== 1 ? "s" : ""}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Dispatch Mode:</span>
                <span className="font-semibold text-slate-200 capitalize">{sendMode} Dispatch</span>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 leading-relaxed">
              Emails will be sent individually to each candidate through the verified system transport.
              Sensitive placeholders will be derived strictly from authoritative database records.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsConfirmModalOpen(false)}
                disabled={sending}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteSend}
                disabled={sending}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition cursor-pointer shadow-lg shadow-indigo-600/30"
              >
                {sending ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Confirm & Send</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
