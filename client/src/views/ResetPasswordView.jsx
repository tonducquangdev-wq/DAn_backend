//Trang Đặt Lại Mật Mật Khẩu (nhận token từ link email)
import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import "../styles/login.css";

export const ResetPasswordView = () => {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const { resetPassword } = useAuth();

  // Lấy token từ query param ?token=xxx
  const token = new URLSearchParams(window.location.search).get("token") || "";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (!token) {
      setError("Link không hợp lệ (thiếu token).");
      return;
    }
    if (!password || !confirmPassword) {
      setError("Vui lòng nhập đầy đủ mật khẩu mới và xác nhận.");
      return;
    }
    if (password.length < 6) {
      setError("Mật khẩu phải có tối thiểu 6 ký tự.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Mật khẩu xác nhận không khớp.");
      return;
    }

    setLoading(true);
    try {
      const res = await resetPassword(token, password);
      if (!res.success) {
        setError(res.message || "Đặt lại mật khẩu thất bại");
      } else {
        setSuccess("Đặt lại mật khẩu thành công! Bạn có thể đăng nhập ngay.");
        setPassword("");
        setConfirmPassword("");
      }
    } catch (err) {
      setError("Có lỗi xảy ra: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="neu-auth-wrapper">
        <div className="flip-card-container" style={{ maxWidth: "400px", height: "auto" }}>
          <div className="flip-card-inner" style={{ transform: "none" }}>
            <div className="form-panel login-panel" style={{ height: "auto", minHeight: "400px" }}>
              <div className="panel-header">
                <div className="neu-icon-circle">
                  <svg viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-2.44 1.09-4.59 2.72-6.21l1.45-1.42c.16-.15.35-.21.55-.21h.01c.2 0 .39.06.55.21l1.45 1.42c1.63 1.62 3.76 2.49 6.21 2.72v5.81H11c-.46 0-.84.24-1.01.63z" />
                  </svg>
                </div>
                <h2 className="panel-title">Thông Báo</h2>
                <p className="panel-subtitle">Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn.</p>
              </div>
              <div className="neu-alert-error" style={{ textAlign: "center" }}>
                ⚠️ Vui lòng sử dụng link reset từ email chúng tôi đã gửi.
              </div>
              <button
                type="button"
                className="neu-submit-btn"
                onClick={() => window.history.back()}
              >
                Quay lại
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="neu-auth-wrapper">
      <div className="flip-card-container" style={{ maxWidth: "400px", height: "auto" }}>
        <div className="flip-card-inner" style={{ transform: "none" }}>
          <div className="form-panel login-panel" style={{ height: "auto", minHeight: "450px" }}>
            <div className="panel-header">
              <div className="neu-icon-circle">
                <svg viewBox="0 0 24 24">
                  <path d="M12 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm6-9h-1V6a5 5 0 0 0-10 0v2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2zm-6-5a3 3 0 0 1 3 3v2H9V6a3 3 0 0 1 3-3z" />
                </svg>
              </div>
              <h2 className="panel-title">Đặt Lại Mật Khẩu</h2>
              <p className="panel-subtitle">Nhập mật khẩu mới cho tài khoản của bạn</p>
            </div>

            {error && (
              <div className="neu-alert-error">⚠️ {error}</div>
            )}
            {success && (
              <div className="neu-alert-success">✅ {success}</div>
            )}

            <form onSubmit={handleSubmit} noValidate className="neu-form">
              <div className="neu-input-field">
                <input
                  type="password"
                  className="neu-input"
                  placeholder="Mật khẩu mới"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="neu-input-field">
                <input
                  type="password"
                  className="neu-input"
                  placeholder="Xác nhận mật khẩu mới"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="neu-submit-btn" disabled={loading}>
                {loading ? "Đang xử lý..." : "Cập Nhật Mật Khẩu"}
              </button>

              <button
                type="button"
                className="neu-link-btn"
                onClick={() => window.location.href = "/"}
              >
                ← Về trang đăng nhập
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};