"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  FiUser, FiTruck, FiClipboard, FiLogOut, FiPlus, FiEdit2, FiTrash2,
  FiMapPin, FiX, FiCheck, FiPackage, FiCalendar, FiLoader, FiAlertCircle,
  FiCamera, FiImage
} from "react-icons/fi";
import { useAuth } from "../context/AuthContext";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";
const CLOUDINARY_CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const CLOUDINARY_UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

const emptyAddress = {
  address_line1: "", address_line2: "", city: "", state: "", pincode: "", country: "India"
};
const emptyCar = {
  vehicle_brand: "", vehicle_model: "", vehicle_year: "", vehicle_licenseplate: ""
};
const inputClass = "w-full rounded-lg border border-stone-200 bg-white px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#B98235] focus:ring-2 focus:ring-[#B98235]/15 disabled:cursor-not-allowed disabled:bg-stone-100";

function Field({ label, required, children }) {
  return <label className="block min-w-0">
    <span className="mb-1.5 block text-sm font-medium text-slate-700">{label}{required && <span className="ml-1 text-red-500">*</span>}</span>
    {children}
  </label>;
}

function SectionCard({ children, className = "" }) {
  return <section className={`rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_3px_18px_rgba(35,25,10,0.035)] sm:p-6 ${className}`}>{children}</section>;
}

function TabButton({ active, onClick, icon: Icon, children, mobile = false }) {
  return <button type="button" onClick={onClick}
    className={`flex items-center justify-center gap-1 rounded-xl font-semibold transition ${mobile
      ? `min-w-0 flex-1 flex-col px-2 py-2 text-[10px] ${active ? "text-[#E4B45E]" : "text-white/75"}`
      : `px-5 py-3 text-sm ${active ? "bg-[#B98235] text-white shadow-sm" : "text-slate-600 hover:bg-stone-100"}`}`}>
    <Icon size={mobile ? 18 : 21} /><span className="text-sm">{children}</span>
  </button>;
}

function PageHeading({ title }) {
  return <div className="mb-5"><h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{title}</h2></div>;
}

function parseAddress(value) {
  if (!value) return {};
  if (typeof value === "object") return value;
  try { return JSON.parse(value); } catch { return {}; }
}

function AccountPanel({ customer, apiFetch, refreshProfile, onLogout, loggingOut }) {
  const address = parseAddress(customer?.customer_shippingaddress);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [name, setName] = useState(customer?.customer_fullname || "");
  const [formAddress, setFormAddress] = useState({
    address_line1: address.address_line1 || "",
    address_line2: address.address_line2 || "",
    city: address.city || "",
    state: address.state || "",
    pincode: address.pincode || "",
    country: address.country || "India"
  });

  useEffect(() => {
    setName(customer?.customer_fullname || "");
    const next = parseAddress(customer?.customer_shippingaddress);
    setFormAddress({
      address_line1: next.address_line1 || "", address_line2: next.address_line2 || "",
      city: next.city || "", state: next.state || "", pincode: next.pincode || "",
      country: next.country || "India"
    });
  }, [customer]);

  const updateAddress = (key, value) => setFormAddress(prev => ({ ...prev, [key]: value }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true); setError(""); setNotice("");
    try {
      await apiFetch("/profile", {
        method: "PUT",
        body: JSON.stringify({
          customer_fullname: name.trim(),
          customer_shippingaddress: {
            ...formAddress,
            full_name: name.trim(),
            phone: customer?.customer_phone || "",
          }
        })
      });
      await refreshProfile?.();
      setEditing(false);
      setNotice("Account details saved.");
    } catch (err) {
      setError(err.message || "Unable to save account details.");
    } finally { setSaving(false); }
  };

  const cancel = () => {
    setName(customer?.customer_fullname || "");
    setFormAddress({
      address_line1: address.address_line1 || "", address_line2: address.address_line2 || "",
      city: address.city || "", state: address.state || "", pincode: address.pincode || "",
      country: address.country || "India"
    });
    setEditing(false); setError("");
  };

  return <div>
    <PageHeading title="Account" />
    <SectionCard>
      <div className="mb-5 flex items-center justify-between gap-3 border-b border-stone-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F7EFE2] text-[#A56D25]"><FiUser size={21} /></div>
          <h3 className="font-semibold text-slate-900">Personal details</h3>
        </div>
        {!editing && <button type="button" onClick={() => { setEditing(true); setNotice(""); }}
          className="inline-flex items-center gap-2 rounded-lg border border-[#B98235] px-3 py-2 text-sm font-semibold text-[#A56D25] hover:bg-[#FBF6EE]"><FiEdit2 color="#B98235"/></button>}
      </div>

      <form onSubmit={save} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" required>
            <input className={inputClass} value={name} disabled={!editing} onChange={e => setName(e.target.value)} required />
          </Field>
          <Field label="Mobile number">
            <input className={inputClass} value={customer?.customer_phone ? `+91 ${customer.customer_phone}` : ""} disabled readOnly />
            {editing && <span className="mt-1 block text-xs text-slate-500">Mobile number changes require OTP verification.</span>}
          </Field>
        </div>
        <div className="border-t border-stone-100 pt-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800"><FiMapPin className="text-[#A56D25]" />Shipping address</div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><Field label="Address line 1" required><input className={inputClass} value={formAddress.address_line1} disabled={!editing} onChange={e => updateAddress("address_line1", e.target.value)} required /></Field></div>
            <div className="sm:col-span-2"><Field label="Address line 2"><input className={inputClass} value={formAddress.address_line2} disabled={!editing} onChange={e => updateAddress("address_line2", e.target.value)} /></Field></div>
            <Field label="City" required><input className={inputClass} value={formAddress.city} disabled={!editing} onChange={e => updateAddress("city", e.target.value)} required /></Field>
            <Field label="State" required><input className={inputClass} value={formAddress.state} disabled={!editing} onChange={e => updateAddress("state", e.target.value)} required /></Field>
            <Field label="PIN code" required><input className={inputClass} inputMode="numeric" maxLength={6} value={formAddress.pincode} disabled={!editing} onChange={e => updateAddress("pincode", e.target.value.replace(/\D/g, ""))} required /></Field>
            <Field label="Country" required><input className={inputClass} value={formAddress.country} disabled={!editing} onChange={e => updateAddress("country", e.target.value)} required /></Field>
          </div>
        </div>
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        {notice && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{notice}</p>}
        {editing && <div className="flex flex-wrap gap-3 pt-1">
          <button disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#B98235] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">{saving ? <FiLoader className="animate-spin" /> : <FiCheck />}Save changes</button>
          <button type="button" onClick={cancel} className="rounded-xl border border-stone-200 px-5 py-3 text-sm font-semibold text-slate-600">Cancel</button>
        </div>}
      </form>
    </SectionCard>
    <div className="mt-4 flex justify-end">
      <button type="button" onClick={onLogout} disabled={loggingOut} className="cursor-pointer inline-flex items-center gap-2 rounded-xl border border-red-200 bg-red-500 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">
        {loggingOut ? <FiLoader className="animate-spin" /> : <FiLogOut />}Logout
      </button>
    </div>
  </div>;
}

function CarModal({ open, onClose, form, setForm, brands, models, years, loading, editing, onSubmit, error, saving, imagePreview, onImageChange, uploading }) {
  if (!open) return null;
  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div role="dialog" aria-modal="true" aria-labelledby="car-modal-title" className="max-h-[80svh] w-full max-w-xl overflow-y-auto rounded-2xl bg-[#FFFEFC] shadow-2xl">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-200 bg-[#FFFEFC] px-5 py-4">
        <div><h3 id="car-modal-title" className="text-lg font-bold text-slate-900">{editing ? "Edit car" : "Add car"}</h3><p className="text-xs text-slate-500">Enter your vehicle details</p></div>
        <button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-stone-100"><FiX size={20} /></button>
      </div>
      <form onSubmit={onSubmit} className="space-y-4 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Car brand" required><select className={inputClass} value={form.vehicle_brand} onChange={e => setForm({ ...emptyCar, vehicle_brand: e.target.value, vehicle_licenseplate: form.vehicle_licenseplate, vehicle_images: form.vehicle_images })} required><option value="">Select brand</option>{brands.map(v => <option key={v} value={v}>{v}</option>)}</select></Field>
          <Field label="Car model" required><select className={inputClass} value={form.vehicle_model} onChange={e => setForm(p => ({ ...p, vehicle_model: e.target.value, vehicle_year: "" }))} disabled={!form.vehicle_brand || loading.models} required><option value="">{loading.models ? "Loading..." : "Select model"}</option>{models.map(v => <option key={v} value={v}>{v}</option>)}</select></Field>
          <Field label="Year" required><select className={inputClass} value={form.vehicle_year} onChange={e => setForm(p => ({ ...p, vehicle_year: e.target.value }))} disabled={!form.vehicle_model || loading.years} required><option value="">{loading.years ? "Loading..." : "Select year"}</option>{years.map(v => <option key={v} value={v}>{v}</option>)}</select></Field>
          <Field label="Vehicle number" required><input className={inputClass} value={form.vehicle_licenseplate} disabled={editing} onChange={e => setForm(p => ({ ...p, vehicle_licenseplate: e.target.value.toUpperCase() }))} placeholder="e.g. TS09AB1234" required /></Field>
        </div>

        <Field label="Vehicle image (one image)">
          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-stone-300 bg-stone-50 p-3 hover:border-[#B98235]">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F7EFE2] text-[#A56D25]"><FiCamera size={20} /></span>
            <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-slate-800">Choose vehicle image</span><span className="block text-xs text-slate-500">JPG, PNG or WEBP · max 5 MB</span></span>
            <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={onImageChange} />
          </label>
          {imagePreview && <div className="relative mt-3 inline-block"><img src={imagePreview} alt="Vehicle preview" className="h-28 w-40 rounded-xl border border-stone-200 bg-white object-cover" /><button type="button" onClick={() => setForm(p => ({ ...p, vehicle_images: [] }))} className="absolute -right-2 -top-2 rounded-full bg-red-600 p-1.5 text-white" aria-label="Remove image"><FiX size={14} /></button></div>}
          {uploading && <p className="mt-2 flex items-center gap-2 text-xs text-slate-500"><FiLoader className="animate-spin" />Uploading image to Cloudinary...</p>}
        </Field>
        {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        {!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET ? <p className="text-xs text-amber-700">Cloudinary setup is required before image uploads can work.</p> : null}
        <div className="flex flex-wrap gap-3 border-t border-stone-100 pt-4">
          <button disabled={saving || uploading} className="inline-flex items-center gap-2 rounded-xl bg-[#B98235] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">{saving ? <FiLoader className="animate-spin" /> : editing ? <FiCheck /> : <FiPlus />}{saving ? "Saving..." : editing ? "Update car" : "Add car"}</button>
          <button type="button" onClick={onClose} className="rounded-xl border border-stone-200 px-5 py-3 text-sm font-semibold text-slate-600">Cancel</button>
        </div>
      </form>
    </div>
  </div>;
}

function getVehicleImage(car) {
  let value = car?.vehicle_images;
  if (typeof value === "string") { try { value = JSON.parse(value); } catch { return value.startsWith("http") ? value : ""; } }
  if (Array.isArray(value)) return typeof value[0] === "string" ? value[0] : value[0]?.url || "";
  if (value && typeof value === "object") return value.url || "";
  return "";
}

function CarsPanel({ apiFetch }) {
  const [cars, setCars] = useState([]);
  const [brands, setBrands] = useState([]);
  const [models, setModels] = useState([]);
  const [years, setYears] = useState([]);
  const [form, setForm] = useState({ ...emptyCar, vehicle_images: [] });
  const [editingPlate, setEditingPlate] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState({ cars: true, brands: true, models: false, years: false });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadCars = useCallback(async () => {
    setLoading(v => ({ ...v, cars: true }));
    try { const data = await apiFetch("/vehicles"); setCars(data.vehicles || []); }
    catch (e) { setError(e.message || "Unable to load vehicles."); }
    finally { setLoading(v => ({ ...v, cars: false })); }
  }, [apiFetch]);

  useEffect(() => {
    let active = true;
    apiFetch("/cars/brands").then(d => { if (active) setBrands(d.brands || []); })
      .catch(e => { if (active) setError(e.message); })
      .finally(() => { if (active) setLoading(v => ({ ...v, brands: false })); });
    loadCars();
    return () => { active = false; };
  }, [apiFetch, loadCars]);

  useEffect(() => {
    if (!form.vehicle_brand) { setModels([]); return; }
    let active = true;
    setLoading(v => ({ ...v, models: true }));
    apiFetch(`/cars/models?brand=${encodeURIComponent(form.vehicle_brand)}`)
      .then(d => { if (active) setModels(d.models || []); })
      .catch(e => { if (active) setError(e.message); })
      .finally(() => { if (active) setLoading(v => ({ ...v, models: false })); });
    return () => { active = false; };
  }, [form.vehicle_brand, apiFetch]);

  useEffect(() => {
    if (!form.vehicle_brand || !form.vehicle_model) { setYears([]); return; }
    let active = true;
    setLoading(v => ({ ...v, years: true }));
    apiFetch(`/cars/years?brand=${encodeURIComponent(form.vehicle_brand)}&model=${encodeURIComponent(form.vehicle_model)}`)
      .then(d => { if (active) setYears(d.years || []); })
      .catch(e => { if (active) setError(e.message); })
      .finally(() => { if (active) setLoading(v => ({ ...v, years: false })); });
    return () => { active = false; };
  }, [form.vehicle_brand, form.vehicle_model, apiFetch]);

  const openAdd = () => { setEditingPlate(null); setForm({ ...emptyCar, vehicle_images: [] }); setError(""); setModalOpen(true); };
  const closeModal = () => { setModalOpen(false); setEditingPlate(null); setForm({ ...emptyCar, vehicle_images: [] }); setError(""); };

  const uploadImage = async file => {
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_UPLOAD_PRESET) throw new Error("Add NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET to your frontend .env.local file.");
    if (!file.type.startsWith("image/")) throw new Error("Please select an image file.");
    if (file.size > 5 * 1024 * 1024) throw new Error("Image must be 5 MB or smaller.");
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("upload_preset", CLOUDINARY_UPLOAD_PRESET);
      body.append("folder", "sr-automotives/vehicles");
      const response = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, { method: "POST", body });
      const result = await response.json();
      if (!response.ok || !result.secure_url) throw new Error(result.error?.message || "Cloudinary image upload failed.");
      setForm(p => ({ ...p, vehicle_images: [result.secure_url] }));
    } finally { setUploading(false); }
  };

  const onImageChange = async e => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    try { await uploadImage(file); }
    catch (err) { setError(err.message); }
    e.target.value = "";
  };

  const submitCar = async e => {
    e.preventDefault(); setSaving(true); setError(""); setNotice("");
    try {
      const endpoint = editingPlate ? `/vehicle/${encodeURIComponent(editingPlate)}` : "/vehicle";
      await apiFetch(endpoint, {
        method: editingPlate ? "PUT" : "POST",
        body: JSON.stringify({ ...form, vehicle_year: Number(form.vehicle_year), vehicle_images: form.vehicle_images || [] })
      });
      setNotice(editingPlate ? "Car updated successfully." : "Car added successfully.");
      closeModal();
      await loadCars();
    } catch (err) { setError(err.message || "Unable to save vehicle."); }
    finally { setSaving(false); }
  };

  const editCar = car => {
    setEditingPlate(car.vehicle_licenseplate);
    setForm({
      vehicle_brand: car.vehicle_brand || "", vehicle_model: car.vehicle_model || "",
      vehicle_year: String(car.vehicle_year || ""), vehicle_licenseplate: car.vehicle_licenseplate || "",
      vehicle_images: getVehicleImage(car) ? [getVehicleImage(car)] : []
    });
    setError(""); setModalOpen(true);
  };

  const deleteCar = async car => {
    if (!window.confirm(`Delete vehicle ${car.vehicle_licenseplate}?`)) return;
    try {
      await apiFetch(`/vehicle/${encodeURIComponent(car.vehicle_licenseplate)}`, { method: "DELETE" });
      setCars(prev => prev.filter(v => v.vehicle_licenseplate !== car.vehicle_licenseplate));
      setNotice("Car deleted successfully.");
    } catch (e) { setError(e.message || "Unable to delete vehicle."); }
  };

  const imagePreview = form.vehicle_images?.[0] || "";

  return <div>
    <div className="mb-5 flex items-center justify-between gap-3">
      <PageHeading title="My Cars" />
      <button type="button" onClick={openAdd} className="-mt-5 inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#B98235] px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#9F6C29]"><FiPlus />Add car</button>
    </div>
    {notice && <p className="mb-4 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</p>}
    {error && !modalOpen && <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
    {loading.cars ? <div className="flex items-center justify-center rounded-2xl border border-stone-200 bg-white py-12 text-sm text-slate-500"><FiLoader className="mr-2 animate-spin" />Loading cars...</div>
      : cars.length === 0 ? <SectionCard className="py-10 text-center"><FiTruck className="mx-auto mb-3 text-[#B98235]" size={34} /><p className="font-semibold text-slate-800">No cars added yet</p><p className="mt-1 text-sm text-slate-500">Add your first vehicle to get started.</p></SectionCard>
      : <div className="grid gap-3 md:grid-cols-2">{cars.map(car => {
        const image = getVehicleImage(car);
        return <article key={car.vehicle_licenseplate} className="flex min-w-0 items-center gap-3 rounded-2xl border border-stone-200 bg-white p-3.5 shadow-sm">
          <div className="flex h-20 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F7F4EF] text-[#9B6A2D]">
            {image ? <img src={image} alt={`${car.vehicle_brand} ${car.vehicle_model}`} className="h-full w-full object-cover" /> : <FiTruck size={36} />}
          </div>
          <div className="min-w-0 flex-1"><h3 className="truncate text-sm font-semibold text-slate-900">{car.vehicle_brand} {car.vehicle_model}</h3><p className="mt-1 text-sm text-slate-600">{car.vehicle_licenseplate}</p><p className="mt-1 text-xs text-slate-500">{car.vehicle_year}</p></div>
          <div className="flex shrink-0 flex-col sm:flex-row"><button type="button" onClick={() => editCar(car)} className="rounded-lg p-2.5 text-slate-600 hover:bg-stone-100" aria-label="Edit car"><FiEdit2 /></button><button type="button" onClick={() => deleteCar(car)} className="rounded-lg p-2.5 text-red-500 hover:bg-red-50" aria-label="Delete car"><FiTrash2 /></button></div>
        </article>;
      })}</div>}
    <CarModal open={modalOpen} onClose={closeModal} form={form} setForm={setForm} brands={brands} models={models} years={years} loading={loading} editing={Boolean(editingPlate)} onSubmit={submitCar} error={error} saving={saving} imagePreview={imagePreview} onImageChange={onImageChange} uploading={uploading} />
  </div>;
}

function parseItems(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") { try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed : []; } catch { return []; } }
  return [];
}

function OrdersPanel({ apiFetch }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    apiFetch("/orders").then(d => { if (active) setOrders(d.orders || []); })
      .catch(e => { if (active) setError(e.message || "Unable to load orders."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [apiFetch]);
  const money = v => `₹${Number(v || 0).toLocaleString("en-IN")}`;
  return <div><PageHeading title="My Orders" />
    {loading ? <div className="flex items-center justify-center rounded-2xl border border-stone-200 bg-white py-12 text-sm text-slate-500"><FiLoader className="mr-2 animate-spin" />Loading orders...</div>
      : error ? <p className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>
      : orders.length === 0 ? <SectionCard className="py-12 text-center"><FiPackage className="mx-auto mb-3 text-[#B98235]" size={34} /><p className="font-semibold">No orders yet</p></SectionCard>
      : <div className="space-y-4">{orders.map(order => {
        const items = parseItems(order.items ?? order.order_items);
        return <SectionCard key={order.order_id}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-100 pb-3"><div><p className="font-bold text-slate-900">#{order.order_id}</p><p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500"><FiCalendar />{order.order_date ? new Date(order.order_date).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }) : "Date unavailable"}</p></div><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold capitalize text-emerald-700">{order.order_status || "Pending"}</span></div>
          <div className="divide-y divide-stone-100">{items.map((item, i) => <div key={`${item.item_id || i}`} className="flex items-center gap-3 py-3"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-stone-50 text-[#9B6A2D]"><FiPackage size={23} /></div><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-slate-800">{item.name || "Order item"}</p><p className="mt-1 text-xs capitalize text-slate-500">{item.item_type || "Item"} · {money(item.unit_price)} × {item.quantity || 1}</p></div><p className="shrink-0 text-sm font-bold">{money(item.total ?? Number(item.unit_price || 0) * Number(item.quantity || 1))}</p></div>)}</div>
          <div className="flex items-center justify-between border-t border-stone-100 pt-3 text-sm"><span className="text-slate-500">{items.length} {items.length === 1 ? "item" : "items"}</span><span className="font-bold">{money(order.total_amount)}</span></div>
        </SectionCard>;
      })}</div>}
  </div>;
}

export default function AccountPage() {
  const router = useRouter();
  const { customer, isAuthenticated, authLoading, logout, refreshProfile } = useAuth();
  const [activeTab, setActiveTab] = useState("account");
  const [loggingOut, setLoggingOut] = useState(false);

  const apiFetch = useCallback(async (path, options = {}) => {
    const response = await fetch(`${API_URL}${path}`, {
      ...options, credentials: "include", cache: "no-store",
      headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...options.headers }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.success === false) throw new Error(data.message || "Something went wrong.");
    return data;
  }, []);

  useEffect(() => { if (!authLoading && !isAuthenticated) router.replace("/login?redirect=/account"); }, [authLoading, isAuthenticated, router]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try { await logout(); router.replace("/login"); }
    catch (e) { window.alert(e.message || "Unable to log out."); setLoggingOut(false); }
  };

  if (authLoading) return <div className="flex min-h-[60svh] items-center justify-center gap-2 bg-[#FAF8F4] text-sm text-slate-600"><FiLoader className="animate-spin" />Checking session...</div>;
  if (!isAuthenticated || !customer) return null;

  const tabs = [
    { id: "account", label: "Profile", icon: FiUser },
    { id: "cars", label: "Vehicles", icon: FiTruck },
    { id: "orders", label: "Orders", icon: FiClipboard }
  ];

  return <main className="min-h-[100svh] bg-[#FAF8F4] pb-24 pt-[calc(64px+16px)] text-slate-900 sm:pb-12 sm:pt-[calc(64px+24px)]">
    <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
      <div className="mb-5 flex flex-col gap-4 border-b border-stone-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-[#A56D25]">SR Automotives</p><h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Welcome, {customer.customer_fullname || "Customer"}</h1></div>
        <nav className="hidden items-center gap-1 rounded-2xl border border-stone-200 bg-white p-1.5 shadow-sm sm:flex" aria-label="Account sections">
          {tabs.map(t => <TabButton key={t.id} active={activeTab === t.id} onClick={() => setActiveTab(t.id)} icon={t.icon}>{t.label}</TabButton>)}
        </nav>
      </div>
      {activeTab === "account" && <AccountPanel customer={customer} apiFetch={apiFetch} refreshProfile={refreshProfile} onLogout={handleLogout} loggingOut={loggingOut} />}
      {activeTab === "cars" && <CarsPanel apiFetch={apiFetch} />}
      {activeTab === "orders" && <OrdersPanel apiFetch={apiFetch} />}
    </div>
    <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-white/10 bg-[#111] pb-[max(env(safe-area-inset-bottom),8px)]  shadow-[0_-6px_24px_rgba(0,0,0,0.12)] sm:hidden" aria-label="Mobile account sections">
      {tabs.map(t => <TabButton key={t.id} mobile active={activeTab === t.id} onClick={() => setActiveTab(t.id)} icon={t.icon}>{t.label}</TabButton>)}
    </nav>
  </main>;
}
