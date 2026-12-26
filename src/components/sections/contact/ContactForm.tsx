"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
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

/** The answers in the order the form is read. */
const order: (keyof Values)[] = ["name", "business", "service", "email", "message"];
const empty: Values = { name: "", email: "", business: "", service: "", message: "" };

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "اكتب اسمك.";
  if (v.business.trim().length < 2) e.business = "اكتب اسم المكان أو البراند.";
  if (!v.service) e.service = "اختار الخدمة.";
  if (!v.email.trim()) e.email = "محتاجين إيميلك عشان نرد عليك.";
  else if (!emailRe.test(v.email.trim()))
    e.email = "الإيميل ده ناقصه حاجة. اكتبه كده: name@example.com.";
  if (v.message.trim().length < 10)
    e.message = "احكيلنا أكتر شوية (١٠ حروف على الأقل).";
  return e;
}

type Props = {
  /** Told which answers are complete, and whether the visitor just typed. */
  onAnswers: (done: boolean[], typed: boolean) => void;
};

/** Five answers. They become a message, and WhatsApp opens with it. */
export function ContactForm({ onAnswers }: Props) {
  const params = useSearchParams();
  const presetService = params.get("service") ?? "";
  const plan = params.get("plan") ?? "";
  const period = params.get("period") ?? "";

  const [values, setValues] = useState<Values>({
    ...empty,
    service: services.some((s) => s.slug === presetService) ? presetService : "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [whatsappLink, setWhatsappLink] = useState<string>("");
  const typed = useRef(false);
  const again = useRef(false);

  const missing = validate(values);

  useEffect(() => {
    const wrong = validate(values);
    onAnswers(order.map((k) => !wrong[k]), typed.current);
  }, [values, onAnswers]);

  // the button that was pressed is gone, so the keyboard starts from the new screen
  useEffect(() => {
    if (status === "sent") document.getElementById("cf-sent")?.focus();
    else if (again.current) document.getElementById("cf-name")?.focus();
  }, [status]);

  const set =
    (k: keyof Values) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >
    ) => {
      typed.current = true;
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

  /** One question: its light (it is on when the answer is complete), its name, the place to write, and what is wrong. */
  const ask = (k: keyof Values, name: string, control: React.ReactNode) => (
    <div className="ask" data-for={k} data-done={!missing[k] || undefined} data-wrong={errors[k] ? true : undefined}>
      <label htmlFor={`cf-${k}`}>{name}</label>
      {control}
      {errors[k] && <p id={`cf-${k}-err`}>{errors[k]}</p>}
    </div>
  );
  const field = <K extends keyof Values>(k: K) => ({
    id: `cf-${k}`,
    name: k,
    value: values[k],
    onChange: set(k),
    "aria-required": true,
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": errors[k] ? `cf-${k}-err` : undefined,
  });

  if (status === "sent") {
    return (
      <div id="cf-sent" tabIndex={-1} role="status" className="talk-sent">
        <h2 className="bright-text">رسالتك جاهزة!</h2>
        <p>فتحنالك واتساب والرسالة مكتوبة، ناقص تدوس إرسال. لو ما فتحش لوحده، افتحه من هنا:</p>
        <div className="talk-act">
          <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="btn btn-chrome">
            افتح واتساب
          </a>
          <button
            type="button"
            className="btn btn-glass"
            onClick={() => {
              again.current = true;
              setStatus("idle");
              setValues(empty);
            }}
          >
            ابعت رسالة تانية
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      {ask("name", "اسمك", <input {...field("name")} type="text" autoComplete="name" placeholder="بننادي عليك بإيه؟" />)}
      {ask("business", "المكان أو البراند", <input {...field("business")} type="text" autoComplete="organization" placeholder="مثلًا: كافيه نور" />)}
      {ask(
        "service",
        "محتاج إيه؟",
        <select {...field("service")} data-empty={!values.service || undefined}>
          <option value="">اختار الخدمة</option>
          {services.map((s) => (
            <option key={s.slug} value={s.slug}>
              {`${s.descriptor} (${s.nameAr})`}
            </option>
          ))}
          <option value="other">مش متأكد / حاجة تانية</option>
        </select>,
      )}
      {ask("email", "الإيميل", <input {...field("email")} type="email" dir="ltr" autoComplete="email" inputMode="email" placeholder="name@example.com" />)}
      {ask("message", "احكيلنا", <textarea {...field("message")} rows={3} placeholder="شغلك إيه، ومحتاج إيه بالظبط؟" />)}

      {(plan || period) && (
        <p className="talk-plan">
          الباقة{plan ? `: ${plan}` : ""}
          {period ? ` (${period === "yearly" ? "سنوي" : "شهري"})` : ""} هتتبعت مع رسالتك على واتساب.
        </p>
      )}

      <div className="talk-act">
        <Button type="submit" size="lg" variant="chrome" disabled={status === "sending"}>
          {status === "sending" ? "ثانية واحدة..." : "ابعت على واتساب"}
        </Button>
        <p>هنفتحلك واتساب والرسالة مكتوبة، وانت بس تدوس إرسال.</p>
      </div>
    </form>
  );
}
