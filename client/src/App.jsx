//Component chủ quản, quản lý Tab, phân quyền và Layout
import React, { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { AuthModal } from "./components/AuthModal";
import { AdminLoginView } from "./views/AdminLoginView";
import { ResetPasswordView } from "./views/ResetPasswordView";
import { FloatingMenu } from "./components/FloatingMenu";
import { ProfileModal } from "./components/ProfileModal";
import { NotificationWatcher } from "./components/NotificationWatcher";
import { NotificationCenterDropdown } from "./components/NotificationCenterDropdown";

import { CalendarView } from "./views/CalendarView";
import { StudyGpaView } from "./views/StudyGpaView";
import { TutorView } from "./views/TutorView";
import { WorkoutView } from "./views/WorkoutView";
import { ProjectsView } from "./views/ProjectsView";
import { AdminDashboardView } from "./views/AdminDashboardView";
import { MessagesView } from "./views/MessagesView";
import { DangKyChuyenGiaModal } from "./components/DangKyChuyenGiaModal";
import { MobileBottomNav } from "./components/MobileBottomNav";
import { PwaInstallPrompt } from "./components/PwaInstallPrompt";

function MainApp() {
  const { user, loading, theme, toggleTheme, isAdmin, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("calendar"); // Trang đầu tiên sau khi đăng nhập là trang lịch
  const [chatPartnerId, setChatPartnerId] = useState(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showDangKyModal, setShowDangKyModal] = useState(false);

  const navigateToChat = (partnerId, partnerName) => {
    setChatPartnerId(partnerId);
    setActiveTab("messages");
  };

  // Đường dẫn riêng cho Admin Portal (bí mật, đọc từ Vite env: VITE_ADMIN_PATH)
  const ADMIN_PATH = import.meta.env.VITE_ADMIN_PATH || "/lp-admin-secure";

  // Nhận diện đường dẫn vào cổng Admin Login
  const checkIsAdminPortalFromUrl = () => {
    if (typeof window === "undefined") return false;
    const path = window.location.pathname.toLowerCase();
    const hash = window.location.hash.toLowerCase();
    const search = window.location.search.toLowerCase();
    return (
      path === ADMIN_PATH ||
      path === `${ADMIN_PATH}/login` ||
      hash === ADMIN_PATH.toLowerCase() ||
      hash === `${ADMIN_PATH.toLowerCase()}/login` ||
      search.includes("admin")
    );
  };

  const [isAdminPortal, setIsAdminPortal] = useState(checkIsAdminPortalFromUrl);

  useEffect(() => {
    const handleUrlChange = () => {
      setIsAdminPortal(checkIsAdminPortalFromUrl());
    };
    window.addEventListener("hashchange", handleUrlChange);
    window.addEventListener("popstate", handleUrlChange);
    return () => {
      window.removeEventListener("hashchange", handleUrlChange);
      window.removeEventListener("popstate", handleUrlChange);
    };
  }, []);

  const navigateToUserPortal = () => {
    setIsAdminPortal(false);
    const adminHash = `#${ADMIN_PATH.toLowerCase()}`;
    const adminLoginHash = `#${ADMIN_PATH.toLowerCase()}/login`;
    if (window.location.hash === adminLoginHash || window.location.hash === adminHash) {
      window.history.replaceState(null, "", window.location.pathname);
    }
  };

  useEffect(() => {
    if (user) {
      if (user.role === "admin" && (isAdminPortal || window.location.hash.includes("admin"))) {
        setActiveTab("admin");
      } else {
        setActiveTab("calendar");
      }
    }
  }, [user?._id]);

  if (loading) {
    return (
      <div style={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center", fontWeight: "700", color: "var(--text-main)", background: "var(--neu-bg)" }}>
        🚀 Đang nạp hệ thống Life Planner...
      </div>
    );
  }

  if (!user) {
    const urlParams = new URLSearchParams(window.location.search);
    const resetToken = urlParams.get("token");
    const isResetPage = resetToken || window.location.pathname.includes("/reset-password");

    if (isAdminPortal) {
      return (
        <AdminLoginView
          onBackToUserAuth={navigateToUserPortal}
          onSuccess={() => {
            setIsAdminPortal(false);
            setActiveTab("admin");
          }}
        />
      );
    }
    if (isResetPage) {
      return <ResetPasswordView />;
    }
    return <AuthModal />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case "calendar":
        return <CalendarView />;
      case "study":
        return (
          <StudyGpaView
            onNavigateToTutor={() => setActiveTab("tutors")}
            onOpenDangKyGiaSu={() => setShowDangKyModal(true)}
          />
        );
      case "tutors":
        return (
          <TutorView
            onBack={() => setActiveTab("study")}
            onOpenDangKyGiaSu={() => setShowDangKyModal(true)}
            onNavigateToChat={navigateToChat}
          />
        );
      case "workout":
        return <WorkoutView onNavigateToCalendar={() => setActiveTab("calendar")} />;
      case "messages":
        return <MessagesView initialPartnerId={chatPartnerId} />;
      case "projects":
        return <ProjectsView />;
      case "admin":
        return <AdminDashboardView onBackToApp={() => setActiveTab("calendar")} />;
      default:
        return <CalendarView />;
    }
  };

  return (
    <div className={`app-container no-sidebar ${activeTab === "calendar" ? "calendar-view-active" : ""}`}>
      {/* Top Header Bar */}
      <header className="neu-top-header">
        <div className="brand-logo-inline" onClick={() => setActiveTab("calendar")} style={{ flexShrink: 0, whiteSpace: "nowrap" }}>
          <div className="logo-icon-circle">LP</div>
          <span className="logo-title" style={{ whiteSpace: "nowrap" }}>LIFE PLANNER</span>
        </div>

        {/* Header Right Actions */}
        <div className="header-actions">
          {/* Nút truy cập Admin Portal cho Quản trị viên */}
          {user?.role === "admin" && (
            <button
              onClick={() => setActiveTab(activeTab === "admin" ? "calendar" : "admin")}
              style={{
                padding: "0.35rem 0.85rem",
                borderRadius: "20px",
                border: "1px solid rgba(245, 158, 11, 0.5)",
                background: activeTab === "admin" ? "linear-gradient(135deg, #f59e0b, #d97706)" : "rgba(245, 158, 11, 0.15)",
                color: activeTab === "admin" ? "#fff" : "#f59e0b",
                fontWeight: 700,
                fontSize: "0.8rem",
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.35rem",
                whiteSpace: "nowrap",
                flexShrink: 0,
                minHeight: "36px",
                boxShadow: activeTab === "admin" ? "0 2px 8px rgba(245, 158, 11, 0.4)" : "none",
                transition: "all 0.2s ease"
              }}
              title="Mở Bảng điều khiển Quản trị viên Admin"
            >
              <span style={{ fontSize: "0.9rem", lineHeight: 1 }}>👑</span>
              {activeTab === "admin" ? (
                <>
                  <span className="d-none d-sm-inline">Về Ứng Dụng</span>
                  <span className="d-inline d-sm-none">Về App</span>
                </>
              ) : (
                <>
                  <span className="d-none d-sm-inline">Admin Portal</span>
                  <span className="d-inline d-sm-none">Admin</span>
                </>
              )}
            </button>
          )}

          {/* Huy hiệu Gia sư hoặc PT đã được xác thực */}
          {user?.role === "tutor" && (
            <span
              style={{
                padding: "0.3rem 0.7rem",
                borderRadius: "20px",
                background: "rgba(16, 185, 129, 0.15)",
                color: "#10b981",
                fontSize: "0.75rem",
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                gap: "0.3rem",
                border: "1px solid rgba(16, 185, 129, 0.3)"
              }}
              title="Tài khoản Gia sư đã được kiểm duyệt"
            >
              🎓 Gia Sư Verified
            </span>
          )}

          {user?.role === "pt" && (
            <span
              style={{
                padding: "0.3rem 0.7rem",
                borderRadius: "20px",
                background: "rgba(139, 92, 246, 0.15)",
                color: "#a78bfa",
                fontSize: "0.75rem",
                fontWeight: 700,
                display: "inline-flex",
                alignItems: "center",
                gap: "0.3rem",
                border: "1px solid rgba(139, 92, 246, 0.3)"
              }}
              title="Tài khoản Huấn Luyện Viên PT đã được kiểm duyệt"
            >
              🏋️ PT Verified
            </span>
          )}

          {/* Nút Đăng ký làm Gia Sư cho Sinh viên / User theo style Neumorphism */}
          {(!user?.role || user?.role === "user") && (
            <button
              onClick={() => setShowDangKyModal(true)}
              style={{
                padding: "0.42rem 0.95rem",
                borderRadius: "20px",
                border: "1px solid var(--border-color)",
                background: "var(--neu-bg)",
                color: "var(--primary)",
                fontWeight: 700,
                fontSize: "0.82rem",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.4rem",
                boxShadow: "3px 3px 8px var(--neu-shadow-dark), -3px -3px 8px var(--neu-shadow-light)",
                transition: "all 0.25s ease"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-1px)";
                e.currentTarget.style.boxShadow = "5px 5px 12px var(--neu-shadow-dark), -5px -5px 12px var(--neu-shadow-light)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.boxShadow = "3px 3px 8px var(--neu-shadow-dark), -3px -3px 8px var(--neu-shadow-light)";
              }}
              title="Đăng ký trở thành Gia Sư hoặc Huấn Luyện Viên PT"
            >
              <span style={{ fontSize: "0.95rem" }}>🎓</span>
              <span className="d-none d-sm-inline">Đăng Ký Gia Sư</span>
            </button>
          )}

          {/* Nút Điều Hướng Nhanh Sang Kênh Tin Nhắn & Bạn Bè */}
          <button
            onClick={() => setActiveTab(activeTab === "messages" ? "calendar" : "messages")}
            style={{
              padding: "0.42rem 0.95rem",
              borderRadius: "20px",
              border: activeTab === "messages" ? "1px solid rgba(59, 130, 246, 0.6)" : "1px solid var(--border-color)",
              background: activeTab === "messages" ? "linear-gradient(135deg, #3b82f6, #2563eb)" : "var(--neu-bg)",
              color: activeTab === "messages" ? "#ffffff" : "var(--text-main)",
              fontWeight: 700,
              fontSize: "0.82rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
              boxShadow: activeTab === "messages"
                ? "0 4px 12px rgba(37, 99, 235, 0.4)"
                : "3px 3px 8px var(--neu-shadow-dark), -3px -3px 8px var(--neu-shadow-light)",
              transition: "all 0.25s ease"
            }}
            title="Mở Kênh Tin Nhắn & Bạn Bè"
          >
            <span style={{ fontSize: "0.95rem" }}>💬</span>
            <span className="d-none d-sm-inline">Tin Nhắn</span>
          </button>

          {/* Icon Chuông Thông Báo đã được ẩn theo yêu cầu */}

          <button
            id="header-theme-toggle"
            className="d-flex align-items-center p-0"
            onClick={toggleTheme}
            title={theme === "dark" ? "Chuyển sang Giao diện Sáng (Light)" : "Chuyển sang Giao diện Tối (Dark)"}
            aria-label="Toggle theme"
            style={{ background: "transparent", border: "none" }}
          >
            <div
              style={{
                width: "56px",
                height: "28px",
                borderRadius: "9999px",
                position: "relative",
                background: "var(--neu-bg)",
                border: "1px solid var(--border-color)",
                boxShadow:
                  "inset 2px 2px 4px var(--neu-inset-dark), inset -2px -2px 4px var(--neu-inset-light)",
                transition: "background 0.3s ease"
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: "50%",
                  left: "3px",
                  width: "22px",
                  height: "22px",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: theme === "dark" ? "#fbbf24" : "#6366f1",
                  boxShadow:
                    "2px 2px 6px var(--neu-shadow-dark), -2px -2px 6px var(--neu-shadow-light)",
                  transform: `translate(${theme === "dark" ? "28px" : "0px"}, -50%)`,
                  transition: "transform 300ms ease-out, background 300ms ease"
                }}
              >
                <i
                  className={theme === "dark" ? "bi bi-sun-fill" : "bi bi-moon-stars-fill"}
                  style={{ fontSize: "12px", color: "#ffffff", lineHeight: 1 }}
                />
              </div>
            </div>
          </button>

          {/* Nút Đăng xuất tiện lợi trên Mobile & Header */}
          <button
            id="header-logout-btn"
            className="d-flex align-items-center gap-2 border-0 cursor-pointer"
            onClick={logout}
            title="Đăng xuất"
            style={{
              borderRadius: "12px",
              padding: "6px 14px",
              background: "var(--neu-bg)",
              border: "1px solid var(--border-color)",
              color: "var(--text-main)",
              boxShadow:
                "3px 3px 8px var(--neu-shadow-dark), -3px -3px 8px var(--neu-shadow-light)",
              transition: "all 0.2s"
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(239,68,68,0.1)";
              e.currentTarget.style.borderColor = "rgba(239,68,68,0.35)";
              e.currentTarget.style.color = "#ef4444";
              e.currentTarget.style.boxShadow = "inset 2px 2px 5px rgba(239,68,68,0.15)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "var(--neu-bg)";
              e.currentTarget.style.borderColor = "var(--border-color)";
              e.currentTarget.style.color = "var(--text-main)";
              e.currentTarget.style.boxShadow =
                "3px 3px 8px var(--neu-shadow-dark), -3px -3px 8px var(--neu-shadow-light)";
            }}
            onMouseDown={(e) => {
              e.currentTarget.style.boxShadow =
                "inset 3px 3px 6px var(--neu-inset-dark), inset -3px -3px 6px var(--neu-inset-light)";
            }}
            onMouseUp={(e) => {
              e.currentTarget.style.boxShadow =
                "3px 3px 8px var(--neu-shadow-dark), -3px -3px 8px var(--neu-shadow-light)";
            }}
          >
            <i className="bi bi-box-arrow-right" style={{ fontSize: "16px" }}></i>
            <span style={{ fontSize: "0.85rem", fontWeight: 600, whiteSpace: "nowrap" }}>Thoát</span>
          </button>
          <div
            className="d-none d-md-flex align-items-center gap-2"
            style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--text-main)", cursor: "pointer" }}
            onClick={() => setShowProfileModal(true)}
            title="Xem và chỉnh sửa cài đặt cá nhân & tài khoản"
          >
            <div
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "50%",
                background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: "0.8rem"
              }}
            >
              {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
            </div>
            <span style={{ maxWidth: "120px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {user?.name || "Tài khoản"}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className={`main-wrapper full-width ${activeTab === "calendar" ? "calendar-main-wrapper" : ""}`}>
        {renderContent()}
      </main>

      {/* Bottom Right Floating Bubble Menu */}
      <FloatingMenu
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenProfile={() => setShowProfileModal(true)}
      />

      {/* Giám sát thông báo sự kiện thời gian thực (Âm thanh & Popup) */}
      <NotificationWatcher />

      {/* Modal Cài Đặt Cá Nhân & Tài Khoản (Không chuyển trang) */}
      <ProfileModal
        show={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        onOpenDangKyExpert={() => setShowDangKyModal(true)}
      />

      {/* Modal Nộp Hồ Sơ Đăng Ký Chuyên Gia (Gia Sư & PT) */}
      <DangKyChuyenGiaModal
        show={showDangKyModal}
        onClose={() => setShowDangKyModal(false)}
      />

      {/* Thanh Điều Hướng Đáy Màn Hình Mobile (PWA Mobile Bottom Bar) */}
      <MobileBottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenProfile={() => setShowProfileModal(true)}
        onOpenCreateEvent={() => {
          if (activeTab !== "calendar") {
            sessionStorage.setItem("autoOpenCreateEvent", "true");
            setActiveTab("calendar");
          }
        }}
      />

      {/* Banner / Prompt Gợi Ý Cài Đặt PWA Ra Màn Hình Chính */}
      <PwaInstallPrompt />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
