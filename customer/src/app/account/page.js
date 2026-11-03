"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FiUser,
  FiTruck,
  FiClipboard,
  FiLogOut,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiMapPin,
  FiX,
  FiCheck,
  FiPackage,
  FiCalendar,
  FiLoader,
  FiAlertCircle
} from "react-icons/fi";

import { useAuth } from "../context/AuthContext";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const emptyCar = {
  vehicle_brand: "",
  vehicle_model: "",
  vehicle_year: "",
  vehicle_licenseplate: "",
};

function Field({ label, required, children }) {
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}{required && <span className="ml-1 text-red-500">*</span>}
      </span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-lg border border-stone-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#B98235] focus:ring-2 focus:ring-[#B98235]/15 disabled:cursor-not-allowed disabled:bg-stone-100";

function SectionCard({ children, className = "" }) {
  return (
    <section className={`rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_3px_18px_rgba(35,25,10,0.035)] sm:p-6 ${className}`}>
      {children}
    </section>
  );
}

function TabButton({ active, onClick, icon: Icon, children, mobile = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center justify-center gap-2 rounded-xl font-semibold transition ${
        mobile
          ? `min-w-0 flex-1 flex-col gap-1 px-2 py-2 text-[11px] ${active ? "text-[#E4B45E]" : "text-white/75"}`
          : `px-5 py-3 text-sm ${active ? "bg-[#B98235] text-white shadow-sm" : "text-slate-600 hover:bg-stone-100"}`
      }`}
    >
      <Icon size={mobile ? 21 : 18} strokeWidth={1.8} />
      <span>{children}</span>
    </button>
  );
}

function PageHeading({ eyebrow, title, description }) {
  return (
    <div className="mb-6">
      {eyebrow && <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-[#A56D25]">{eyebrow}</p>}
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h1>
      {description && <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500">{description}</p>}
    </div>
  );
}

function AccountPanel({ customer, onLogout, loggingOut }) {
  const name = customer?.customer_fullname || customer?.full_name || customer?.name || "Customer";
  const phone = customer?.customer_phone || customer?.phone || customer?.mobile || "";
  // authController.getCustomerProfile returns customer_shippingaddress.
  // It is stored as a JSON object by updateCheckoutAddress.
  const address = customer?.customer_shippingaddress ?? null;
  let parsedAddress = address;
  if (typeof address === "string") {
    try { parsedAddress = JSON.parse(address); } catch { parsedAddress = address; }
  }
  const addressText = typeof parsedAddress === "string"
    ? parsedAddress
    : parsedAddress
      ? [
          parsedAddress.address_line1,
          parsedAddress.address_line2,
          parsedAddress.city,
          parsedAddress.state,
          parsedAddress.pincode,
          parsedAddress.country,
        ].filter(Boolean).join(", ")
      : "";

  return (
    <div>
      <PageHeading eyebrow="Your account" title="Account" description="Your personal details and saved delivery address." />
      <div className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
        <SectionCard>
          <div className="mb-5 flex items-center gap-3 border-b border-stone-100 pb-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F7EFE2] text-[#A56D25]">
              <FiUser size={22} />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">Customer information</h2>
              <p className="text-xs text-slate-500">Your registered details</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1 text-xs text-slate-500">Full name</p>
              <p className="font-semibold text-slate-800">{name}</p>
            </div>
            <div>
              <p className="mb-1 text-xs text-slate-500">Mobile number</p>
              <p className="font-semibold text-slate-800">{phone ? `+91 ${phone}` : "Not available"}</p>
            </div>
          </div>
        </SectionCard>

        <SectionCard>
          <div className="mb-5 flex items-center gap-3 border-b border-stone-100 pb-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F7EFE2] text-[#A56D25]">
              <FiMapPin size={22} />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">Shipping address</h2>
              <p className="text-xs text-slate-500">Your saved delivery location</p>
            </div>
          </div>
          <p className="text-sm leading-7 text-slate-700">
            {addressText || "No shipping address is available in the current profile response."}
          </p>
        </SectionCard>
      </div>

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={onLogout}
          disabled={loggingOut}
          className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
        >
          {loggingOut ? <FiAlertCircle className="animate-spin" size={17} /> : <FiLogOut size={17} />}
          {loggingOut ? "Logging out..." : "Logout"}
        </button>
      </div>
    </div>
  );
}

function CarForm({ form, setForm, brands, models, years, loading, editing, onSubmit, onCancel, error, saving }) {
  return (
    <SectionCard>
      <div className="mb-5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F7EFE2] text-[#A56D25]">
            <FiTruck size={22} />
          </div>
          <div>
            <h2 className="font-semibold text-slate-900">{editing ? "Edit car" : "Add a car"}</h2>
            <p className="text-xs text-slate-500">{editing ? "Update the selected vehicle details" : "Add your vehicle for faster service"}</p>
          </div>
        </div>
        {editing && (
          <button type="button" onClick={onCancel} className="rounded-lg p-2 text-slate-500 hover:bg-stone-100" aria-label="Cancel editing">
            <X size={19} />
          </button>
        )}
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Car brand" required>
            <select
              className={inputClass}
              value={form.vehicle_brand}
              onChange={(e) => setForm({ ...emptyCar, vehicle_brand: e.target.value, vehicle_licenseplate: form.vehicle_licenseplate })}
              required
            >
              <option value="">Select brand</option>
              {brands.map((brand) => <option key={brand} value={brand}>{brand}</option>)}
            </select>
          </Field>
          <Field label="Car model" required>
            <select
              className={inputClass}
              value={form.vehicle_model}
              onChange={(e) => setForm((prev) => ({ ...prev, vehicle_model: e.target.value, vehicle_year: "" }))}
              disabled={!form.vehicle_brand || loading.models}
              required
            >
              <option value="">{loading.models ? "Loading models..." : "Select model"}</option>
              {models.map((model) => <option key={model} value={model}>{model}</option>)}
            </select>
          </Field>
          <Field label="Manufacturing year" required>
            <select
              className={inputClass}
              value={form.vehicle_year}
              onChange={(e) => setForm((prev) => ({ ...prev, vehicle_year: e.target.value }))}
              disabled={!form.vehicle_model || loading.years}
              required
            >
              <option value="">{loading.years ? "Loading years..." : "Select year"}</option>
              {years.map((year) => <option key={year} value={year}>{year}</option>)}
            </select>
          </Field>
          <Field label="Vehicle number" required>
            <input
              className={inputClass}
              value={form.vehicle_licenseplate}
              onChange={(e) => setForm((prev) => ({ ...prev, vehicle_licenseplate: e.target.value.toUpperCase() }))}
              placeholder="e.g. TS09AB1234"
              autoComplete="off"
              required
              disabled={Boolean(editing)}
            />
          </Field>
        </div>
        {error && <p className="flex items-start gap-2 rounded-lg bg-red-50 px-3 py-2.5 text-sm text-red-600"><AlertCircle size={17} className="mt-0.5 shrink-0" />{error}</p>}
        <div className="flex flex-wrap gap-3 pt-1">
          <button type="submit" disabled={saving} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#B98235] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#9F6C29] disabled:opacity-60">
            {saving ? <FiAlertCircle size={17} className="animate-spin" /> : editing ? <Check size={17} /> : <FiPlus size={17} />}
            {saving ? "Please wait..." : editing ? "Update car" : "Add car"}
          </button>
          {editing && <button type="button" onClick={onCancel} className="rounded-xl border border-stone-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-stone-50">Cancel</button>}
        </div>
      </form>
    </SectionCard>
  );
}

function CarsPanel({ apiFetch }) {
  const [cars, setCars] = useState([]);
  const [brands, setBrands] = useState([]);
  const [models, setModels] = useState([]);
  const [years, setYears] = useState([]);
  const [form, setForm] = useState(emptyCar);
  const [editingPlate, setEditingPlate] = useState(null);
  const [loading, setLoading] = useState({ cars: true, brands: true, models: false, years: false });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadCars = useCallback(async () => {
    setLoading((v) => ({ ...v, cars: true }));
    try {
      const data = await apiFetch("/vehicles");
      setCars(data.vehicles || []);
    } catch (e) {
      setError(e.message || "Unable to load your cars.");
    } finally {
      setLoading((v) => ({ ...v, cars: false }));
    }
  }, [apiFetch]);

  useEffect(() => {
    let active = true;
    apiFetch("/cars/brands")
      .then((data) => { if (active) setBrands(data.brands || []); })
      .catch((e) => { if (active) setError(e.message || "Unable to load car brands."); })
      .finally(() => { if (active) setLoading((v) => ({ ...v, brands: false })); });
    loadCars();
    return () => { active = false; };
  }, [apiFetch, loadCars]);

  useEffect(() => {
    if (!form.vehicle_brand) {
      setModels([]);
      setYears([]);
      return;
    }
    let active = true;
    setLoading((v) => ({ ...v, models: true }));
    apiFetch(`/cars/models?brand=${encodeURIComponent(form.vehicle_brand)}`)
      .then((data) => { if (active) setModels(data.models || []); })
      .catch((e) => { if (active) setError(e.message || "Unable to load car models."); })
      .finally(() => { if (active) setLoading((v) => ({ ...v, models: false })); });
    return () => { active = false; };
  }, [form.vehicle_brand, apiFetch]);

  useEffect(() => {
    if (!form.vehicle_brand || !form.vehicle_model) {
      setYears([]);
      return;
    }
    let active = true;
    setLoading((v) => ({ ...v, years: true }));
    apiFetch(`/cars/years?brand=${encodeURIComponent(form.vehicle_brand)}&model=${encodeURIComponent(form.vehicle_model)}`)
      .then((data) => { if (active) setYears(data.years || []); })
      .catch((e) => { if (active) setError(e.message || "Unable to load manufacturing years."); })
      .finally(() => { if (active) setLoading((v) => ({ ...v, years: false })); });
    return () => { active = false; };
  }, [form.vehicle_brand, form.vehicle_model, apiFetch]);

  const resetForm = () => {
    setForm(emptyCar);
    setEditingPlate(null);
    setError("");
  };

  const submitCar = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const endpoint = editingPlate
        ? `/vehicle/${encodeURIComponent(editingPlate)}`
        : "/vehicle";
      const method = editingPlate ? "PUT" : "POST";
      await apiFetch(endpoint, {
        method,
        body: JSON.stringify({
          ...form,
          vehicle_year: Number(form.vehicle_year),
        }),
      });
      setNotice(editingPlate ? "Car details updated." : "Car added successfully.");
      resetForm();
      await loadCars();
    } catch (e) {
      setError(e.message || "Unable to save this car.");
    } finally {
      setSaving(false);
    }
  };

  const editCar = (car) => {
    setEditingPlate(car.vehicle_licenseplate);
    setError("");
    setNotice("");
    setForm({
      vehicle_brand: car.vehicle_brand || "",
      vehicle_model: car.vehicle_model || "",
      vehicle_year: String(car.vehicle_year || ""),
      vehicle_licenseplate: car.vehicle_licenseplate || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteCar = async (car) => {
    const plate = car.vehicle_licenseplate;
    if (!window.confirm(`Delete vehicle ${plate}?`)) return;
    setError("");
    setNotice("");
    try {
      await apiFetch(`/vehicle/${encodeURIComponent(plate)}`, { method: "DELETE" });
      setCars((prev) => prev.filter((item) => item.vehicle_licenseplate !== plate));
      if (editingPlate === plate) resetForm();
      setNotice("Car deleted successfully.");
    } catch (e) {
      setError(e.message || "Unable to delete this car.");
    }
  };

  return (
    <div>
      <PageHeading eyebrow="Your garage" title="My Cars" description="Manage your vehicles for faster service and better recommendations." />
      <CarForm
        form={form} setForm={setForm} brands={brands} models={models} years={years}
        loading={loading} editing={Boolean(editingPlate)} onSubmit={submitCar}
        onCancel={resetForm} error={error} saving={saving}
      />

      {notice && <p className="mt-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">{notice}</p>}
      <div className="mb-4 mt-7 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Your vehicles</h2>
          <p className="mt-0.5 text-sm text-slate-500">{cars.length} {cars.length === 1 ? "car" : "cars"} saved</p>
        </div>
      </div>

      {loading.cars ? (
        <div className="flex items-center justify-center rounded-2xl border border-stone-200 bg-white py-12 text-sm text-slate-500"><FiAlertCircle className="mr-2 animate-spin" size={18} />Loading your cars...</div>
      ) : cars.length === 0 ? (
        <SectionCard className="py-10 text-center">
          <FiTruck className="mx-auto mb-3 text-[#B98235]" size={34} />
          <p className="font-semibold text-slate-800">No cars added yet</p>
          <p className="mt-1 text-sm text-slate-500">Use the form above to add your first vehicle.</p>
        </SectionCard>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {cars.map((car) => (
            <article key={car.vehicle_licenseplate} className="flex min-w-0 items-center gap-3 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-[0_3px_18px_rgba(35,25,10,0.035)] sm:gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[#F7F4EF] text-[#9B6A2D] sm:h-20 sm:w-20">
                <FiTruck size={38} strokeWidth={1.35} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="truncate font-semibold text-slate-900">{car.vehicle_brand} {car.vehicle_model}</h3>
                <p className="mt-1 text-sm font-medium tracking-wide text-slate-600">{car.vehicle_licenseplate}</p>
                <p className="mt-1 text-xs text-slate-500">{car.vehicle_year || "Year not provided"}</p>
              </div>
              <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                <button type="button" onClick={() => editCar(car)} className="rounded-lg p-2.5 text-slate-600 transition hover:bg-stone-100 hover:text-[#A56D25]" aria-label={`Edit ${car.vehicle_licenseplate}`}><FiEdit2 size={17} /></button>
                <button type="button" onClick={() => deleteCar(car)} className="rounded-lg p-2.5 text-red-500 transition hover:bg-red-50" aria-label={`Delete ${car.vehicle_licenseplate}`}><FiTrash2 size={17} /></button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function OrdersPanel({ apiFetch }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch("/orders")
      .then((data) => { if (active) setOrders(data.orders || []); })
      .catch((e) => { if (active) setError(e.message || "Unable to load your orders."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [apiFetch]);

  const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN")}`;
  const getItems = (order) => {
    const rawItems = order.items ?? order.order_items ?? order.products ?? [];
    if (Array.isArray(rawItems)) return rawItems;
    if (typeof rawItems === "string") {
      try {
        const parsed = JSON.parse(rawItems);
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    }
    return [];
  };

  return (
    <div>
      <PageHeading eyebrow="Purchase history" title="My Orders" description="View your previous orders and the items included in each order." />
      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-stone-200 bg-white py-12 text-sm text-slate-500"><FiAlertCircle className="mr-2 animate-spin" size={18} />Loading your orders...</div>
      ) : error ? (
        <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">{error}</div>
      ) : orders.length === 0 ? (
        <SectionCard className="py-12 text-center">
          <Package className="mx-auto mb-3 text-[#B98235]" size={34} />
          <p className="font-semibold text-slate-800">No orders yet</p>
          <p className="mt-1 text-sm text-slate-500">Your orders will appear here after you make a purchase.</p>
        </SectionCard>
      ) : (
        <div className="space-y-4">
          {orders.map((order, index) => {
            const id = order.order_id || order.id || `Order ${index + 1}`;
            const items = getItems(order);
            const status = order.order_status || order.status || "Order placed";
            return (
              <SectionCard key={id}>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 pb-4">
                  <div>
                    <p className="font-bold text-slate-900">#{order.order_number || id}</p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500"><FiCalendar size={14} />{order.order_date ? new Date(order.order_date).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "Date unavailable"}</p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold capitalize text-emerald-700">{status}</span>
                </div>
                <div className="divide-y divide-stone-100">
                  {items.length ? items.map((item, itemIndex) => (
                    <div key={item.order_item_id || item.product_id || itemIndex} className="flex items-center gap-3 py-3">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-stone-50 text-[#9B6A2D]">
                        <FiPackage size={25} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-sm font-semibold text-slate-800">{item.name || "Order item"}</p>
                        <p className="mt-1 text-xs capitalize text-slate-500">{item.item_type || "Item"} · {money(item.unit_price)} × {item.quantity || 1}</p>
                      </div>
                      <p className="shrink-0 text-sm font-bold text-slate-900">{money(item.total ?? (Number(item.unit_price || 0) * Number(item.quantity || 1)))}</p>
                    </div>
                  )) : (
                    <p className="py-4 text-sm text-slate-500">Item details are not included in the orders response.</p>
                  )}
                </div>
                <div className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-500">
                  <span>Payment: {order.payment_type || "Not available"}{order.payment_mode ? ` (${order.payment_mode})` : ""}</span>
                  <span>Payment status: <span className="font-semibold capitalize text-slate-700">{order.payment_status || "Not available"}</span></span>
                </div>
                <div className="flex items-center justify-between border-t border-stone-100 pt-4">
                  <span className="text-sm text-slate-500">{items.length} {items.length === 1 ? "item" : "items"}</span>
                  <p className="text-base font-bold text-slate-900">{money(order.total_amount)}</p>
                </div>
              </SectionCard>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AccountPage() {
  const router = useRouter();
  const { customer, isAuthenticated, authLoading, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("account");
  const [loggingOut, setLoggingOut] = useState(false);

  const apiFetch = useCallback(async (path, options = {}) => {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      credentials: "include",
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
      cache: "no-store",
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.success === false) {
      throw new Error(data.message || "Something went wrong. Please try again.");
    }
    return data;
  }, []);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) router.replace("/login?redirect=/account");
  }, [authLoading, isAuthenticated, router]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      router.replace("/login");
    } catch (error) {
      window.alert(error.message || "Unable to log out. Please try again.");
      setLoggingOut(false);
    }
  };

  if (authLoading) {
    return <div className="flex min-h-[60svh] items-center justify-center gap-2 bg-[#FAF8F4] text-sm text-slate-600"><FiAlertCircle size={18} className="animate-spin" />Checking your session...</div>;
  }
  if (!isAuthenticated || !customer) return null;

  const tabs = [
    { id: "account", label: "Account", icon: FiUser },
    { id: "cars", label: "My Cars", icon: FiTruck },
    { id: "orders", label: "My Orders", icon: FiClipboard },
  ];

  return (
    <main className="min-h-[100svh] bg-[#FAF8F4] pb-24 pt-[calc(64px+20px)] text-slate-900 sm:pb-12 sm:pt-[calc(64px+30px)]">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-5 border-b border-stone-200 pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-[#A56D25]">SR Automotives</p>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Welcome, {customer.customer_fullname || "Customer"}</h1>
            <p className="mt-1 text-sm text-slate-500">Manage your account, vehicles and orders.</p>
          </div>
          <nav className="hidden items-center gap-1 rounded-2xl border border-stone-200 bg-white p-1.5 shadow-sm sm:flex" aria-label="Account sections">
            {tabs.map((tab) => <TabButton key={tab.id} active={activeTab === tab.id} onClick={() => setActiveTab(tab.id)} icon={tab.icon}>{tab.label}</TabButton>)}
          </nav>
        </div>

        <div className="min-h-[420px]">
          {activeTab === "account" && <AccountPanel customer={customer} onLogout={handleLogout} loggingOut={loggingOut} />}
          {activeTab === "cars" && <CarsPanel apiFetch={apiFetch} />}
          {activeTab === "orders" && <OrdersPanel apiFetch={apiFetch} />}
        </div>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-white/10 bg-[#111111] px-3 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 shadow-[0_-6px_24px_rgba(0,0,0,0.12)] sm:hidden" aria-label="Mobile account sections">
        {tabs.map((tab) => <TabButton key={tab.id} mobile active={activeTab === tab.id} onClick={() => setActiveTab(tab.id)} icon={tab.icon}>{tab.label}</TabButton>)}
      </nav>
    </main>
  );
}
