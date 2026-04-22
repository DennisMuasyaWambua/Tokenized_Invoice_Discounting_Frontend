"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  clearAuthSession,
  extractResults,
  getStoredAuthToken,
  getStoredUser,
  invoices,
  normalizeInvoice,
  type InvoiceCreatePayload,
  type LoginResponse,
  type NormalizedInvoice,
} from "../utils/api";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 2,
  }).format(value || 0);

const formatDate = (value?: string) => {
  if (!value) {
    return "Not available";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-KE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
};

const statusStyles: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  approved: "bg-blue-100 text-blue-800 border-blue-200",
  funded: "bg-emerald-100 text-emerald-800 border-emerald-200",
  settled: "bg-violet-100 text-violet-800 border-violet-200",
  completed: "bg-slate-200 text-slate-800 border-slate-300",
  rejected: "bg-rose-100 text-rose-800 border-rose-200",
  defaulted: "bg-red-100 text-red-800 border-red-200",
};

const statusLabel = (status: string) =>
  status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const statusOptions = [
  "all",
  "pending",
  "approved",
  "funded",
  "settled",
  "completed",
  "rejected",
  "defaulted",
] as const;

const defaultCreateForm = (): InvoiceCreatePayload => {
  const today = new Date();
  const dueDate = new Date(today);
  dueDate.setDate(today.getDate() + 30);

  const toDateInput = (value: Date) => value.toISOString().slice(0, 10);

  return {
    invoice_number: `UI-TEST-${Date.now()}`,
    invoice_amount: "50000.00",
    invoice_date: toDateInput(today),
    due_date: toDateInput(dueDate),
    discount_rate: "4.25",
    advance_rate: "85.00",
    advance_amount: "42500.00",
    retention_amount: "7500.00",
    status: "pending",
  };
};

const demoInvoices: NormalizedInvoice[] = [
  {
    id: 900001,
    invoiceNumber: "TEST-MEDIFI-20260403-001",
    patientName: "Test Patient Alpha",
    insurerName: "Jubilee Test Insurance",
    supplierName: "Machackos Medical Center",
    buyerName: "Jubilee Test Insurance",
    financierName: "Not assigned",
    invoiceAmount: 125000,
    baseAmount: 125000,
    advanceAmount: 106250,
    fundedAmount: 0,
    retentionAmount: 18750,
    discountRate: 4.5,
    advanceRate: 85,
    status: "pending",
    invoiceDate: "2026-04-01",
    dueDate: "2026-05-01",
    uploadDate: "2026-04-03T09:10:00Z",
    submittedAt: "2026-04-03T09:10:00Z",
    approvedAt: "",
    fundedAt: "",
    settledAt: "",
    serviceDescription: "Demo outpatient claim to verify the invoice review experience.",
    contractReference: "DEMO-CONTRACT-001",
    documentUrl: "",
    raw: {
      id: 900001,
      patientName: "Test Patient Alpha",
      insurerName: "Jubilee Test Insurance",
      amount: "125000.00",
      invoice_number: "TEST-MEDIFI-20260403-001",
      invoice_amount: "125000.00",
      invoice_date: "2026-04-01",
      due_date: "2026-05-01",
      discount_rate: "4.50",
      advance_rate: "85.00",
      advance_amount: "106250.00",
      retention_amount: "18750.00",
      status: "pending",
      submitted_at: "2026-04-03T09:10:00Z",
      serviceDescription: "Demo outpatient claim to verify the invoice review experience.",
    },
  },
  {
    id: 900002,
    invoiceNumber: "TEST-MEDIFI-20260403-002",
    patientName: "Test Patient Beta",
    insurerName: "AAR Test Cover",
    supplierName: "Machackos Medical Center",
    buyerName: "AAR Test Cover",
    financierName: "Nexus Liquidity Pool A",
    invoiceAmount: 248500,
    baseAmount: 248500,
    advanceAmount: 198800,
    fundedAmount: 198800,
    retentionAmount: 49700,
    discountRate: 3.75,
    advanceRate: 80,
    status: "approved",
    invoiceDate: "2026-03-28",
    dueDate: "2026-04-27",
    uploadDate: "2026-04-02T11:30:00Z",
    submittedAt: "2026-04-02T11:30:00Z",
    approvedAt: "2026-04-02T15:00:00Z",
    fundedAt: "",
    settledAt: "",
    serviceDescription: "Demo inpatient reimbursement claim for financing workflow checks.",
    contractReference: "DEMO-CONTRACT-002",
    documentUrl: "",
    raw: {
      id: 900002,
      patientName: "Test Patient Beta",
      insurerName: "AAR Test Cover",
      amount: "248500.00",
      invoice_number: "TEST-MEDIFI-20260403-002",
      invoice_amount: "248500.00",
      invoice_date: "2026-03-28",
      due_date: "2026-04-27",
      discount_rate: "3.75",
      advance_rate: "80.00",
      advance_amount: "198800.00",
      fundedAmount: "198800.00",
      retention_amount: "49700.00",
      status: "approved",
      submitted_at: "2026-04-02T11:30:00Z",
      approved_at: "2026-04-02T15:00:00Z",
      serviceDescription: "Demo inpatient reimbursement claim for financing workflow checks.",
    },
  },
  {
    id: 900003,
    invoiceNumber: "TEST-MEDIFI-20260403-003",
    patientName: "Test Patient Gamma",
    insurerName: "Madison Test Health",
    supplierName: "Machackos Medical Center",
    buyerName: "Madison Test Health",
    financierName: "Nexus Liquidity Pool B",
    invoiceAmount: 89000,
    baseAmount: 89000,
    advanceAmount: 69420,
    fundedAmount: 69420,
    retentionAmount: 19580,
    discountRate: 5,
    advanceRate: 78,
    status: "funded",
    invoiceDate: "2026-03-20",
    dueDate: "2026-04-15",
    uploadDate: "2026-03-31T08:15:00Z",
    submittedAt: "2026-03-31T08:15:00Z",
    approvedAt: "2026-03-31T13:40:00Z",
    fundedAt: "2026-04-01T10:05:00Z",
    settledAt: "",
    serviceDescription: "Demo specialist care claim with funded status for testing invoice states.",
    contractReference: "DEMO-CONTRACT-003",
    documentUrl: "",
    raw: {
      id: 900003,
      patientName: "Test Patient Gamma",
      insurerName: "Madison Test Health",
      amount: "89000.00",
      invoice_number: "TEST-MEDIFI-20260403-003",
      invoice_amount: "89000.00",
      invoice_date: "2026-03-20",
      due_date: "2026-04-15",
      discount_rate: "5.00",
      advance_rate: "78.00",
      advance_amount: "69420.00",
      fundedAmount: "69420.00",
      retention_amount: "19580.00",
      status: "funded",
      submitted_at: "2026-03-31T08:15:00Z",
      approved_at: "2026-03-31T13:40:00Z",
      funded_at: "2026-04-01T10:05:00Z",
      serviceDescription: "Demo specialist care claim with funded status for testing invoice states.",
    },
  },
];

const Dashboard = () => {
  const router = useRouter();
  const [authReady, setAuthReady] = useState(false);
  const [token, setToken] = useState("");
  const [user, setUser] = useState<LoginResponse["user"] | null>(null);
  const [invoiceItems, setInvoiceItems] = useState<NormalizedInvoice[]>([]);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [createMessage, setCreateMessage] = useState("");
  const [createError, setCreateError] = useState("");
  const [isCreatingInvoice, setIsCreatingInvoice] = useState(false);
  const [createForm, setCreateForm] = useState<InvoiceCreatePayload>(defaultCreateForm);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<(typeof statusOptions)[number]>("all");

  useEffect(() => {
    const storedToken = getStoredAuthToken();
    const storedUser = getStoredUser();

    if (!storedToken) {
      router.replace("/login");
      return;
    }

    setToken(storedToken);
    setUser(storedUser);
    setAuthReady(true);
  }, [router]);

  useEffect(() => {
    if (!authReady || !token) {
      return;
    }

    const loadInvoices = async () => {
      setIsLoading(true);
      setError("");
      setInfoMessage("");

      try {
        const payload = await invoices.list(token);
        const normalized = extractResults(payload)
          .map(normalizeInvoice)
          .sort((left, right) => {
            const leftDate = new Date(left.submittedAt || left.invoiceDate || 0).getTime();
            const rightDate = new Date(right.submittedAt || right.invoiceDate || 0).getTime();
            return rightDate - leftDate;
          });

        const resolvedInvoices = normalized.length > 0 ? normalized : demoInvoices;

        setInvoiceItems(resolvedInvoices);
        setSelectedInvoiceId((current) => current ?? resolvedInvoices[0]?.id ?? null);

        if (normalized.length === 0) {
          setInfoMessage(
            "Live API returned zero invoices for this account, so demo invoices are shown for local UI testing."
          );
        }
      } catch (fetchError) {
        if (fetchError instanceof Error && fetchError.message.includes("401")) {
          clearAuthSession();
          router.replace("/login");
          return;
        }

        setError("We could not load your invoices right now. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };

    loadInvoices();
  }, [authReady, router, token]);

  const selectedInvoice =
    invoiceItems.find((invoice) => invoice.id === selectedInvoiceId) || null;

  const visibleInvoices = invoiceItems.filter((invoice) => {
    const matchesSearch =
      searchTerm.trim().length === 0 ||
      [
        invoice.invoiceNumber,
        invoice.patientName,
        invoice.insurerName,
        invoice.supplierName,
        invoice.contractReference,
      ]
        .join(" ")
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || invoice.status.toLowerCase() === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const totalInvoiceValue = invoiceItems.reduce(
    (sum, invoice) => sum + (invoice.invoiceAmount || invoice.baseAmount),
    0
  );
  const totalFundedValue = invoiceItems.reduce(
    (sum, invoice) => sum + (invoice.fundedAmount || invoice.advanceAmount),
    0
  );
  const pendingCount = invoiceItems.filter((invoice) => invoice.status === "pending").length;
  const averageDiscountRate =
    invoiceItems.length > 0
      ? invoiceItems.reduce((sum, invoice) => sum + invoice.discountRate, 0) / invoiceItems.length
      : 0;

  const refreshSelectedInvoice = async (invoice: NormalizedInvoice) => {
    if (!token) {
      return;
    }

    setSelectedInvoiceId(invoice.id);
    setIsDetailLoading(true);

    try {
      const detail = await invoices.getById(token, invoice.id);
      const normalizedDetail = normalizeInvoice(detail);

      setInvoiceItems((current) =>
        current.map((item) => (item.id === normalizedDetail.id ? normalizedDetail : item))
      );
    } catch {
      // Keep the list record visible even if the detail endpoint is unavailable.
    } finally {
      setIsDetailLoading(false);
    }
  };

  const handleLogout = () => {
    clearAuthSession();
    router.replace("/login");
  };

  const handleCreateFormChange = (field: keyof InvoiceCreatePayload, value: string) => {
    setCreateForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleCreateInvoice = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!token) {
      return;
    }

    setCreateError("");
    setCreateMessage("");
    setIsCreatingInvoice(true);

    try {
      const created = normalizeInvoice(await invoices.create(token, createForm));

      setInvoiceItems((current) => {
        const withoutDemo = current.filter((invoice) => invoice.id < 900000);
        return [created, ...withoutDemo];
      });
      setSelectedInvoiceId(created.id);
      setInfoMessage("");
      setCreateMessage(`Invoice ${created.invoiceNumber} created successfully.`);
      setCreateForm(defaultCreateForm());
    } catch (submitError) {
      setCreateError(
        submitError instanceof Error
          ? submitError.message
          : "We could not create the invoice right now."
      );
    } finally {
      setIsCreatingInvoice(false);
    }
  };

  if (!authReady || isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 lg:p-10">
        <div className="mx-auto max-w-7xl space-y-6">
          <div className="h-32 rounded-[28px] bg-gradient-to-br from-[#0052a3] to-[#002952]" />
          <div className="grid gap-4 md:grid-cols-4">
            {[...Array(4)].map((_, index) => (
              <div key={index} className="h-32 animate-pulse rounded-2xl bg-white shadow-sm" />
            ))}
          </div>
          <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
            <div className="h-[28rem] animate-pulse rounded-3xl bg-white shadow-sm" />
            <div className="h-[28rem] animate-pulse rounded-3xl bg-white shadow-sm" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f7fb] text-gray-900">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <section className="overflow-hidden rounded-[28px] bg-gradient-to-br from-[#0052a3] via-[#00458a] to-[#002952] shadow-[0_24px_80px_rgba(0,82,163,0.24)]">
          <div className="flex flex-col gap-8 p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between lg:p-10">
            <div className="max-w-2xl">
              <div className="mb-6 flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-xl font-bold text-white">
                  N
                </div>
                <div>
                  <p className="text-lg font-semibold text-white">Nexus Protocol</p>
                  <p className="text-xs uppercase tracking-[0.24em] text-white/65">
                    Receivables Financing Dashboard
                  </p>
                </div>
              </div>

              <h1 className="text-3xl font-bold text-white sm:text-4xl">
                Invoices and funding details in one operational view
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-6 text-white/80 sm:text-base">
                Review invoice performance, inspect financing terms, and verify the underlying details
                without leaving the dashboard.
              </p>
            </div>

            <div className="flex flex-col gap-3 rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur-sm sm:min-w-72">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-white/65">Signed in as</p>
                <p className="mt-2 text-lg font-semibold text-white">
                  {user?.company_name || user?.username || "Platform user"}
                </p>
                <p className="text-sm text-white/80">
                  {user?.role?.name || "User"} · {user?.email || "No email available"}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/16"
              >
                Sign out
              </button>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-3xl border border-[#dbe6f4] bg-white p-5 shadow-sm">
            <p className="text-xs uppercase tracking-[0.18em] text-gray-500">Total invoices</p>
            <p className="mt-4 text-3xl font-bold text-gray-900">{invoiceItems.length}</p>
            <p className="mt-2 text-sm text-gray-500">Records available to this account</p>
          </div>
          <div className="rounded-3xl border border-[#dbe6f4] bg-white p-5 shadow-sm">
            <p className="text-xs uppercase tracking-[0.18em] text-gray-500">Invoice value</p>
            <p className="mt-4 text-3xl font-bold text-gray-900">{formatCurrency(totalInvoiceValue)}</p>
            <p className="mt-2 text-sm text-gray-500">Combined submitted receivables</p>
          </div>
          <div className="rounded-3xl border border-[#dbe6f4] bg-white p-5 shadow-sm">
            <p className="text-xs uppercase tracking-[0.18em] text-gray-500">Funded amount</p>
            <p className="mt-4 text-3xl font-bold text-gray-900">{formatCurrency(totalFundedValue)}</p>
            <p className="mt-2 text-sm text-gray-500">Disbursed or advanced capital</p>
          </div>
          <div className="rounded-3xl border border-[#dbe6f4] bg-white p-5 shadow-sm">
            <p className="text-xs uppercase tracking-[0.18em] text-gray-500">Pending / avg rate</p>
            <p className="mt-4 text-3xl font-bold text-gray-900">
              {pendingCount} <span className="text-lg font-semibold text-gray-500">/ {averageDiscountRate.toFixed(2)}%</span>
            </p>
            <p className="mt-2 text-sm text-gray-500">Approval queue and discount pricing</p>
          </div>
        </section>

        <section className="rounded-[28px] border border-[#dbe6f4] bg-white shadow-sm">
          <div className="border-b border-[#e4ecf6] p-6">
            <p className="text-xs uppercase tracking-[0.18em] text-gray-500">Create invoice</p>
            <h2 className="mt-2 text-2xl font-bold text-gray-900">Production test submission</h2>
            <p className="mt-2 text-sm text-gray-500">
              This form uses the live Railway contract: bearer auth plus form-encoded invoice creation.
            </p>
          </div>

          <form onSubmit={handleCreateInvoice} className="grid gap-4 p-6 md:grid-cols-2 xl:grid-cols-5">
            <label className="block">
              <span className="mb-2 block text-xs font-medium uppercase tracking-[0.14em] text-gray-500">
                Invoice number
              </span>
              <input
                value={createForm.invoice_number}
                onChange={(event) => handleCreateFormChange("invoice_number", event.target.value)}
                className="w-full rounded-2xl border border-[#d7e2f1] bg-[#f7fafe] px-4 py-3 text-sm outline-none transition focus:border-[#0052a3] focus:ring-2 focus:ring-[#0052a3]/20"
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-medium uppercase tracking-[0.14em] text-gray-500">
                Amount
              </span>
              <input
                value={createForm.invoice_amount}
                onChange={(event) => handleCreateFormChange("invoice_amount", event.target.value)}
                className="w-full rounded-2xl border border-[#d7e2f1] bg-[#f7fafe] px-4 py-3 text-sm outline-none transition focus:border-[#0052a3] focus:ring-2 focus:ring-[#0052a3]/20"
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-medium uppercase tracking-[0.14em] text-gray-500">
                Invoice date
              </span>
              <input
                type="date"
                value={createForm.invoice_date}
                onChange={(event) => handleCreateFormChange("invoice_date", event.target.value)}
                className="w-full rounded-2xl border border-[#d7e2f1] bg-[#f7fafe] px-4 py-3 text-sm outline-none transition focus:border-[#0052a3] focus:ring-2 focus:ring-[#0052a3]/20"
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-medium uppercase tracking-[0.14em] text-gray-500">
                Due date
              </span>
              <input
                type="date"
                value={createForm.due_date}
                onChange={(event) => handleCreateFormChange("due_date", event.target.value)}
                className="w-full rounded-2xl border border-[#d7e2f1] bg-[#f7fafe] px-4 py-3 text-sm outline-none transition focus:border-[#0052a3] focus:ring-2 focus:ring-[#0052a3]/20"
                required
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-medium uppercase tracking-[0.14em] text-gray-500">
                Status
              </span>
              <select
                value={createForm.status}
                onChange={(event) => handleCreateFormChange("status", event.target.value)}
                className="w-full rounded-2xl border border-[#d7e2f1] bg-[#f7fafe] px-4 py-3 text-sm outline-none transition focus:border-[#0052a3] focus:ring-2 focus:ring-[#0052a3]/20"
              >
                {statusOptions
                  .filter((status) => status !== "all")
                  .map((status) => (
                    <option key={status} value={status}>
                      {statusLabel(status)}
                    </option>
                  ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-medium uppercase tracking-[0.14em] text-gray-500">
                Discount rate
              </span>
              <input
                value={createForm.discount_rate}
                onChange={(event) => handleCreateFormChange("discount_rate", event.target.value)}
                className="w-full rounded-2xl border border-[#d7e2f1] bg-[#f7fafe] px-4 py-3 text-sm outline-none transition focus:border-[#0052a3] focus:ring-2 focus:ring-[#0052a3]/20"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-medium uppercase tracking-[0.14em] text-gray-500">
                Advance rate
              </span>
              <input
                value={createForm.advance_rate}
                onChange={(event) => handleCreateFormChange("advance_rate", event.target.value)}
                className="w-full rounded-2xl border border-[#d7e2f1] bg-[#f7fafe] px-4 py-3 text-sm outline-none transition focus:border-[#0052a3] focus:ring-2 focus:ring-[#0052a3]/20"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-medium uppercase tracking-[0.14em] text-gray-500">
                Advance amount
              </span>
              <input
                value={createForm.advance_amount}
                onChange={(event) => handleCreateFormChange("advance_amount", event.target.value)}
                className="w-full rounded-2xl border border-[#d7e2f1] bg-[#f7fafe] px-4 py-3 text-sm outline-none transition focus:border-[#0052a3] focus:ring-2 focus:ring-[#0052a3]/20"
              />
            </label>

            <label className="block">
              <span className="mb-2 block text-xs font-medium uppercase tracking-[0.14em] text-gray-500">
                Retention amount
              </span>
              <input
                value={createForm.retention_amount}
                onChange={(event) => handleCreateFormChange("retention_amount", event.target.value)}
                className="w-full rounded-2xl border border-[#d7e2f1] bg-[#f7fafe] px-4 py-3 text-sm outline-none transition focus:border-[#0052a3] focus:ring-2 focus:ring-[#0052a3]/20"
              />
            </label>

            <div className="flex items-end">
              <button
                type="submit"
                disabled={isCreatingInvoice}
                className="w-full rounded-2xl bg-[#0052a3] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#00458a] disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isCreatingInvoice ? "Creating..." : "Create invoice"}
              </button>
            </div>

            <div className="md:col-span-2 xl:col-span-5">
              {createMessage ? (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                  {createMessage}
                </div>
              ) : null}

              {createError ? (
                <div className="mt-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {createError}
                </div>
              ) : null}
            </div>
          </form>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1.4fr_0.9fr]">
          <div className="rounded-[28px] border border-[#dbe6f4] bg-white shadow-sm">
            <div className="border-b border-[#e4ecf6] p-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-gray-500">Invoices</p>
                  <h2 className="mt-2 text-2xl font-bold text-gray-900">Receivables ledger</h2>
                  <p className="mt-2 text-sm text-gray-500">
                    Browse invoice records and open a detailed financing view on selection.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]">
                  <input
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Search invoice, patient, insurer, contract"
                    className="w-full rounded-2xl border border-[#d7e2f1] bg-[#f7fafe] px-4 py-3 text-sm outline-none transition focus:border-[#0052a3] focus:ring-2 focus:ring-[#0052a3]/20"
                  />
                  <select
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(event.target.value as (typeof statusOptions)[number])
                    }
                    className="w-full rounded-2xl border border-[#d7e2f1] bg-[#f7fafe] px-4 py-3 text-sm outline-none transition focus:border-[#0052a3] focus:ring-2 focus:ring-[#0052a3]/20"
                  >
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>
                        {status === "all" ? "All statuses" : statusLabel(status)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="p-3 sm:p-4">
              {infoMessage ? (
                <div className="mb-4 rounded-2xl border border-[#c8d9ef] bg-[#eef5ff] p-4 text-sm text-[#0c3d73]">
                  {infoMessage}
                </div>
              ) : null}

              {error ? (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {error}
                </div>
              ) : visibleInvoices.length === 0 ? (
                <div className="flex min-h-80 flex-col items-center justify-center rounded-[24px] border border-dashed border-[#c8d7ec] bg-[#fbfcfe] px-6 text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0052a3]/10 text-[#0052a3]">
                    <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.8}
                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586A1 1 0 0113.293 3.293l4.414 4.414A1 1 0 0118 8.414V19a2 2 0 01-2 2z"
                      />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">No invoices found</h3>
                  <p className="mt-2 max-w-md text-sm leading-6 text-gray-500">
                    {invoiceItems.length === 0
                      ? "This account currently has no invoices on the live API, but the dashboard is ready to render them once records are available."
                      : "No invoices match your current search or status filter."}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {visibleInvoices.map((invoice) => {
                    const isSelected = invoice.id === selectedInvoiceId;

                    return (
                      <button
                        key={invoice.id}
                        type="button"
                        onClick={() => refreshSelectedInvoice(invoice)}
                        className={`w-full rounded-[24px] border p-5 text-left transition ${
                          isSelected
                            ? "border-[#0052a3] bg-[#edf5ff] shadow-[0_18px_35px_rgba(0,82,163,0.12)]"
                            : "border-[#e4ecf6] bg-white hover:border-[#b9cde8] hover:bg-[#f9fbff]"
                        }`}
                      >
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                          <div className="space-y-3">
                            <div className="flex flex-wrap items-center gap-3">
                              <p className="text-lg font-semibold text-gray-900">{invoice.invoiceNumber}</p>
                              <span
                                className={`rounded-full border px-3 py-1 text-xs font-medium ${statusStyles[invoice.status] || "bg-slate-100 text-slate-700 border-slate-200"}`}
                              >
                                {statusLabel(invoice.status)}
                              </span>
                            </div>

                            <div className="grid gap-2 text-sm text-gray-600 sm:grid-cols-2">
                              <p>
                                <span className="font-medium text-gray-900">Patient:</span> {invoice.patientName}
                              </p>
                              <p>
                                <span className="font-medium text-gray-900">Insurer:</span> {invoice.insurerName}
                              </p>
                              <p>
                                <span className="font-medium text-gray-900">Supplier:</span> {invoice.supplierName}
                              </p>
                              <p>
                                <span className="font-medium text-gray-900">Due:</span> {formatDate(invoice.dueDate)}
                              </p>
                            </div>
                          </div>

                          <div className="grid min-w-52 gap-3 text-sm">
                            <div className="rounded-2xl bg-[#f6f9fe] p-3">
                              <p className="text-xs uppercase tracking-[0.14em] text-gray-500">Invoice amount</p>
                              <p className="mt-2 text-lg font-semibold text-gray-900">
                                {formatCurrency(invoice.invoiceAmount || invoice.baseAmount)}
                              </p>
                            </div>
                            <div className="rounded-2xl bg-[#f6f9fe] p-3">
                              <p className="text-xs uppercase tracking-[0.14em] text-gray-500">Funded</p>
                              <p className="mt-2 text-lg font-semibold text-gray-900">
                                {formatCurrency(invoice.fundedAmount || invoice.advanceAmount)}
                              </p>
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <aside className="rounded-[28px] border border-[#dbe6f4] bg-white shadow-sm">
            <div className="border-b border-[#e4ecf6] p-6">
              <p className="text-xs uppercase tracking-[0.18em] text-gray-500">Invoice details</p>
              <h2 className="mt-2 text-2xl font-bold text-gray-900">Selected record</h2>
              <p className="mt-2 text-sm text-gray-500">
                View parties, pricing, timeline, and supporting contract context.
              </p>
            </div>

            <div className="p-6">
              {!selectedInvoice ? (
                <div className="flex min-h-80 flex-col items-center justify-center rounded-[24px] border border-dashed border-[#c8d7ec] bg-[#fbfcfe] px-6 text-center">
                  <h3 className="text-lg font-semibold text-gray-900">No invoice selected</h3>
                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    Choose an invoice from the ledger to inspect its full details.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="rounded-[24px] bg-[#0b1f37] p-5 text-white">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.18em] text-white/60">Invoice number</p>
                        <h3 className="mt-3 text-2xl font-semibold">{selectedInvoice.invoiceNumber}</h3>
                      </div>
                      <span
                        className={`rounded-full border px-3 py-1 text-xs font-medium ${statusStyles[selectedInvoice.status] || "bg-slate-100 text-slate-700 border-slate-200"}`}
                      >
                        {statusLabel(selectedInvoice.status)}
                      </span>
                    </div>

                    <div className="mt-6 grid gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs uppercase tracking-[0.16em] text-white/55">Invoice amount</p>
                        <p className="mt-2 text-2xl font-semibold">
                          {formatCurrency(selectedInvoice.invoiceAmount || selectedInvoice.baseAmount)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs uppercase tracking-[0.16em] text-white/55">Advance / funded</p>
                        <p className="mt-2 text-2xl font-semibold">
                          {formatCurrency(selectedInvoice.fundedAmount || selectedInvoice.advanceAmount)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-3xl border border-[#e4ecf6] bg-[#f8fbff] p-4">
                      <p className="text-xs uppercase tracking-[0.16em] text-gray-500">Parties</p>
                      <div className="mt-4 space-y-3 text-sm text-gray-600">
                        <p><span className="font-medium text-gray-900">Patient:</span> {selectedInvoice.patientName}</p>
                        <p><span className="font-medium text-gray-900">Insurer:</span> {selectedInvoice.insurerName}</p>
                        <p><span className="font-medium text-gray-900">Supplier:</span> {selectedInvoice.supplierName}</p>
                        <p><span className="font-medium text-gray-900">Financier:</span> {selectedInvoice.financierName}</p>
                      </div>
                    </div>
                    <div className="rounded-3xl border border-[#e4ecf6] bg-[#f8fbff] p-4">
                      <p className="text-xs uppercase tracking-[0.16em] text-gray-500">Pricing</p>
                      <div className="mt-4 space-y-3 text-sm text-gray-600">
                        <p><span className="font-medium text-gray-900">Discount rate:</span> {selectedInvoice.discountRate.toFixed(2)}%</p>
                        <p><span className="font-medium text-gray-900">Advance rate:</span> {selectedInvoice.advanceRate.toFixed(2)}%</p>
                        <p><span className="font-medium text-gray-900">Advance amount:</span> {formatCurrency(selectedInvoice.advanceAmount)}</p>
                        <p><span className="font-medium text-gray-900">Retention:</span> {formatCurrency(selectedInvoice.retentionAmount)}</p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-3xl border border-[#e4ecf6] p-4">
                    <p className="text-xs uppercase tracking-[0.16em] text-gray-500">Timeline</p>
                    <div className="mt-4 grid gap-3 text-sm text-gray-600 sm:grid-cols-2">
                      <p><span className="font-medium text-gray-900">Invoice date:</span> {formatDate(selectedInvoice.invoiceDate)}</p>
                      <p><span className="font-medium text-gray-900">Due date:</span> {formatDate(selectedInvoice.dueDate)}</p>
                      <p><span className="font-medium text-gray-900">Uploaded:</span> {formatDate(selectedInvoice.uploadDate)}</p>
                      <p><span className="font-medium text-gray-900">Submitted:</span> {formatDate(selectedInvoice.submittedAt)}</p>
                      <p><span className="font-medium text-gray-900">Approved:</span> {formatDate(selectedInvoice.approvedAt)}</p>
                      <p><span className="font-medium text-gray-900">Funded:</span> {formatDate(selectedInvoice.fundedAt)}</p>
                      <p><span className="font-medium text-gray-900">Settled:</span> {formatDate(selectedInvoice.settledAt)}</p>
                      <p><span className="font-medium text-gray-900">Contract ref:</span> {selectedInvoice.contractReference || "Not linked"}</p>
                    </div>
                  </div>

                  <div className="rounded-3xl border border-[#e4ecf6] p-4">
                    <p className="text-xs uppercase tracking-[0.16em] text-gray-500">Service description</p>
                    <p className="mt-3 text-sm leading-6 text-gray-600">
                      {selectedInvoice.serviceDescription || "No service description is available for this invoice yet."}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => refreshSelectedInvoice(selectedInvoice)}
                      className="rounded-2xl bg-[#0052a3] px-4 py-3 text-sm font-medium text-white transition hover:bg-[#00458a]"
                    >
                      {isDetailLoading ? "Refreshing..." : "Refresh details"}
                    </button>

                    {selectedInvoice.documentUrl ? (
                      <a
                        href={selectedInvoice.documentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-2xl border border-[#d1deef] px-4 py-3 text-sm font-medium text-[#0052a3] transition hover:bg-[#f5f9ff]"
                      >
                        Open invoice document
                      </a>
                    ) : null}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
