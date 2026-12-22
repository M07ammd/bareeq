"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { services } from "@/data/services";
import { siteConfig } from "@/data/site-config";

type Values = {
  name: string;
  email: string;
  business: string;
  service: string;
  message: string;
};
type Errors = Partial<Record<keyof Values, string>>;
type Status = "idle" | "sending" | "sent" | "failed";

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "اكتب اسمك.";
  if (!v.email.trim()) e.email = "محتاجين إيميلك عشان نرد عليك.";
  else if (!emailRe.test(v.email.trim()))
    e.email = "الإيميل ده ناقصه حاجة. اكتبه كده: name@example.com.";
  if (v.business.trim().length < 2) e.business = "اكتب اسم المكان أو البراند.";
  if (!v.service) e.service = "اختار الخدمة.";
  if (v.message.trim().length < 10)
    e.message = "احكيلنا أكتر شوية (١٠ حروف على الأقل).";
  return e;
}

const field =
  "w-full rounded-xl border bg-void/70 px-5 py-3.5 text-text outline-none transition-[box-shadow,border-color] placeholder:text-text-faint focus:border-ice/70 focus:shadow-[0_0_0_4px_rgb(102_199_255/0.15),0_0_24px_-6px_rgb(102_199_255/0.6)]";

export function ContactForm() {
  const params = useSearchParams();
  const presetService = params.get("service") ?? "";
  const plan = params.get("plan") ?? "";
  const period = params.get("period") ?? "";

  const [values, setValues] = useState<Values>({
    name: "",
    email: "",
    business: "",
    service: services.some((s) => s.slug === presetService) ? presetService : "",
    message: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [whatsappLink, setWhatsappLink] = useState<string>("");

  const set =
    (k: keyof Values) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >
    ) => {
      setValues((v) => ({ ...v, [k]: e.target.value }));
      if (errors[k]) setErrors((er) => ({ ...er, [k]: undefined }));
    };

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    if (Object.keys(errs).length) {
      setStatus("idle");
      // move focus to the first invalid field
      const first = Object.keys(errs)[0];
      document.getElementById(`cf-${first}`)?.focus();
      return;
    }

    setStatus("sending");

    // Map service slug to Arabic title
    const targetService = services.find((s) => s.slug === values.service);
    const serviceTitle = targetService
      ? `${targetService.nameAr} (${targetService.descriptor})`
      : values.service === "other"
      ? "باقة على المقاس / حاجة تانية"
      : values.service;

    const planInfo = plan
      ? `\n📌 الباقة: ${plan} (${period === "yearly" ? "سنوي" : "شهري"})`
      : "";

    // Build structured WhatsApp message
    const text = `أهلًا بريق، عندي استفسار من الموقع:

👤 الاسم: ${values.name}
💼 المكان / البراند: ${values.business}
📧 الإيميل: ${values.email}
🎯 الخدمة: ${serviceTitle}${planInfo}

📝 التفاصيل:
${values.message}`;

    const phone =
      siteConfig.contact.whatsapp?.replace(/\D/g, "") || "201093637469";
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;

    setWhatsappLink(url);
    setStatus("sent");

    // Open WhatsApp in a new tab/window
    if (typeof window !== "undefined") {
      window.open(url, "_blank");
    }
  }

  const err = (k: keyof Values) =>
    errors[k] ? (
      <p id={`cf-${k}-err`} className="mt-2 text-sm font-medium text-error">
        {errors[k]}
      </p>
    ) : null;
  const a11y = (k: keyof Values) => ({
    id: `cf-${k}`,
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `cf-${k}-err` : undefined,
    className: `${field} ${errors[k] ? "border-error" : "border-white/15"}`,
  });

  if (status === "sent") {
    return (
      <div
        role="status"
        className="win p-8 text-center md:p-12"
      >
        <div className="chrome-disc mx-auto mb-5 h-16 w-16 text-electric">
          <svg
            className="h-8 w-8"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <h2 className="chrome-text text-2xl font-extrabold md:text-3xl">
          رسالتك جاهزة!
        </h2>
        <p className="mt-3 text-base text-text-muted">
          فتحنالك واتساب عشان تبعت رسالتك على طول لفريق{" "}
          <strong className="text-text">BAREEQ</strong>.
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          {whatsappLink && (
            <a
              href={whatsappLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-chrome inline-flex items-center gap-2"
            >
              <span>افتح واتساب</span>
              <span>💬</span>
            </a>
          )}
          <button
            type="button"
            onClick={() => {
              setStatus("idle");
              setValues({
                name: "",
                email: "",
                business: "",
                service: "",
                message: "",
              });
            }}
            className="btn btn-glass"
          >
            ابعت رسالة تانية
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="win grid gap-6 p-6 md:p-10"
    >
      <div>
        <label
          htmlFor="cf-name"
          className="mb-2 block font-display font-bold text-text"
        >
          الاسم
        </label>
        <input
          {...a11y("name")}
          type="text"
          autoComplete="name"
          placeholder="اسمك"
          value={values.name}
          onChange={set("name")}
        />
        {err("name")}
      </div>

      <div>
        <label
          htmlFor="cf-email"
          className="mb-2 block font-display font-bold text-text"
        >
          الإيميل
        </label>
        <input
          {...a11y("email")}
          type="email"
          dir="ltr"
          autoComplete="email"
          inputMode="email"
          placeholder="name@example.com"
          value={values.email}
          onChange={set("email")}
          style={{ textAlign: "start" }}
        />
        {err("email")}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label
            htmlFor="cf-business"
            className="mb-2 block font-display font-bold text-text"
          >
            اسم المكان أو البراند
          </label>
          <input
            {...a11y("business")}
            type="text"
            autoComplete="organization"
            placeholder="مثلًا: كافيه نور"
            value={values.business}
            onChange={set("business")}
          />
          {err("business")}
        </div>
        <div>
          <label
            htmlFor="cf-service"
            className="mb-2 block font-display font-bold text-text"
          >
            محتاج إيه؟
          </label>
          <select
            {...a11y("service")}
            value={values.service}
            onChange={set("service")}
          >
            <option value="">اختار الخدمة</option>
            {services.map((s) => (
              <option key={s.slug} value={s.slug}>
                {`${s.nameAr} | ${s.descriptor}`}
              </option>
            ))}
            <option value="other">مش متأكد / حاجة تانية</option>
          </select>
          {err("service")}
        </div>
      </div>

      <div>
        <label
          htmlFor="cf-message"
          className="mb-2 block font-display font-bold text-text"
        >
          احكيلنا
        </label>
        <textarea
          {...a11y("message")}
          rows={5}
          placeholder="شغلك إيه، ومحتاج إيه بالظبط؟"
          value={values.message}
          onChange={set("message")}
        />
        {err("message")}
      </div>

      {(plan || period) && (
        <p className="chip !rounded-xl !px-4 !py-2.5">
          الباقة{plan ? `: ${plan}` : ""}
          {period ? ` (${period === "yearly" ? "سنوي" : "شهري"})` : ""} هتتبعت
          مع رسالتك على واتساب.
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button
          type="submit"
          size="lg"
          disabled={status === "sending"}
          className="w-full sm:w-auto"
        >
          {status === "sending" ? "ثانية واحدة..." : "ابعت على واتساب"}
        </Button>
        <span className="text-xs text-text-faint">
          هنفتحلك واتساب والرسالة مكتوبة، وانت بس تدوس إرسال.
        </span>
      </div>
    </form>
  );
}
