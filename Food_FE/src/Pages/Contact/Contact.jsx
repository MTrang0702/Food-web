import React, { useState } from "react";
import FieldError from "../../Components/Common/FieldError";
import {
  collectErrors,
  hasErrors,
  validateEmail,
  validateRequired,
} from "../../utils/validate";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };
  const onSubmit = (e) => {
    e.preventDefault();
    setSent(false);
    const newErrors = collectErrors({
      name: validateRequired(form.name, "Vui lòng nhập họ và tên."),
      email: validateEmail(form.email),
      message: validateRequired(form.message, "Vui lòng nhập nội dung."),
    });
    setErrors(newErrors);
    if (hasErrors(newErrors)) return;

    // Lưu ý: gắn API khi backend có endpoint /contact. Hiện tại lưu tạm localStorage.
    const list = JSON.parse(localStorage.getItem("contactMessages") || "[]");
    list.push({ ...form, at: new Date().toISOString() });
    localStorage.setItem("contactMessages", JSON.stringify(list));
    setSent(true);
    setForm({ name: "", email: "", subject: "", message: "" });
  };

  return (
    <div>
      <section className="hl-hero">
        <div className="hl-container py-14 md:py-20 text-white">
          <div className="hl-eyebrow text-mintra-gold">Liên hệ</div>
          <h1 className="mt-2 font-display text-4xl md:text-5xl font-bold text-mintra-gold">
            CHÚNG TÔI LUÔN LẮNG NGHE BẠN
          </h1>
          <p className="mt-2 max-w-xl text-white/85">
            Gửi câu hỏi, góp ý hay nhu cầu hợp tác – đội ngũ MINTRA sẽ phản hồi trong vòng 24h.
          </p>
        </div>
      </section>

      <section className="hl-section-tight">
        <div className="hl-container grid gap-8 lg:grid-cols-2">
          {/* Thông tin */}
          <div className="space-y-5">
            <div className="hl-card p-5">
              <div className="hl-eyebrow">Văn phòng chính</div>
              <div className="mt-1 font-display text-xl font-bold text-mintra-brown">
                MINTRA Headquarters
              </div>
              <p className="mt-2 text-sm text-mintra-ink/80">
                Số 1 Đại Cồ Việt, phường Bách Khoa, quận Hai Bà Trưng, Hà Nội
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="hl-card p-5">
                <div className="text-xs text-mintra-gold2 font-bold">Hotline</div>
                <a className="mt-1 block font-bold text-red-600" href="tel:19001755">
                  1900 1755
                </a>
              </div>
              <div className="hl-card p-5">
                <div className="text-xs text-mintra-gold2 font-bold">Email</div>
                <a className="mt-1 block font-bold text-mintra-red break-all" href="mailto:support@mintra.vn">
                  support@mintra.vn
                </a>
              </div>
              <div className="hl-card p-5">
                <div className="text-xs text-mintra-gold2 font-bold">Giờ làm việc</div>
                <div className="mt-1 text-sm font-semibold text-mintra-brown">07:00 – 22:30</div>
              </div>
              <div className="hl-card p-5">
                <div className="text-xs text-mintra-gold2 font-bold">Fanpage</div>
                <a className="mt-1 block font-bold text-mintra-red" href="https://www.facebook.com/" target="_blank" rel="noreferrer">
                  fb.com/MINTRA
                </a>
              </div>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={onSubmit} noValidate className="hl-card p-6 space-y-4">
            <h2 className="font-display text-2xl font-bold text-mintra-brown">Gửi tin nhắn cho chúng tôi</h2>

            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="text-xs font-semibold text-mintra-brown">Họ và tên *</span>
                <input
                  name="name" value={form.name} onChange={onChange}
                  className="hl-input mt-1" placeholder="Nguyễn Văn A"
                />
                <FieldError message={errors.name} />
              </label>
              <label className="block">
                <span className="text-xs font-semibold text-mintra-brown">Email *</span>
                <input
                  type="email" name="email" value={form.email} onChange={onChange}
                  className="hl-input mt-1" placeholder="email@example.com"
                />
                <FieldError message={errors.email} />
              </label>
            </div>

            <label className="block">
              <span className="text-xs font-semibold text-mintra-brown">Chủ đề</span>
              <input
                name="subject" value={form.subject} onChange={onChange}
                className="hl-input mt-1" placeholder="Tôi muốn góp ý về..."
              />
            </label>

            <label className="block">
              <span className="text-xs font-semibold text-mintra-brown">Nội dung *</span>
              <textarea
                rows={5} name="message" value={form.message} onChange={onChange}
                className="hl-input mt-1 rounded-2xl" placeholder="Nhập nội dung..."
              />
              <FieldError message={errors.message} />
            </label>

            <button type="submit" className="hl-btn-primary hl-btn-lg">
              Gửi tin nhắn
            </button>
            {sent && (
              <div className="rounded-xl bg-green-50 text-green-700 text-sm px-4 py-3">
                ✓ Đã gửi thành công! Chúng tôi sẽ liên hệ lại sớm nhất.
              </div>
            )}
          </form>
        </div>
      </section>
    </div>
  );
}
