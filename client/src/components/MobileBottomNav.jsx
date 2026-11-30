//Thanh điều hướng chuẩn Mobile App dưới đáy màn hình
import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

export const MobileBottomNav = ({ activeTab, setActiveTab, onOpenProfile, onOpenCreateEvent }) => {
  const { user } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  // Lấy tổng số tin nhắn chưa đọc định kỳ để hiện badge
  useEffect(() => {
    let isMounted = true;
    const fetchUnread = async () => {
      try {
        const res = await api.getTongTinNhanChuaDoc();
        if (isMounted && res.success && res.data) {
          setUnreadCount(res.data.unread_count || 0);
        }
      } catch (err) {
        // im lặng
      }
    };

    fetchUnread();
    const interval = setInterval(fetchUnread, 10000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const handleTabClick = (tabId) => {
    if (tabId === "profile") {
      if (onOpenProfile) onOpenProfile();
      return;
    }
    setActiveTab(tabId);
  };

  // Nút FAB ở giữa footer: điều hướng trực tiếp đến trang Công Việc (Dự án)
  const handleGoToProjects = () => {
    setActiveTab("projects");
  };

  return (
    <nav className="mobile-bottom-nav-bar">
      {/* 1. LỊCH */}
      <button
        type="button"
        className={`mobile-bar-item ${activeTab === "calendar" ? "active" : ""}`}
        onClick={() => handleTabClick("calendar")}
        aria-label="Lịch"
      >
        <div className="mobile-bar-icon-box">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
        </div>
        <span className="mobile-bar-label">Lịch</span>
      </button>

      {/* 2. HỌC TẬP */}
      <button
        type="button"
        className={`mobile-bar-item ${activeTab === "study" ? "active" : ""}`}
        onClick={() => handleTabClick("study")}
        aria-label="Học tập"
      >
        <div className="mobile-bar-icon-box">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
            <path d="M6 12v5c3 3 9 3 12 0v-5" />
          </svg>
        </div>
        <span className="mobile-bar-label">Học tập</span>
      </button>

      {/* 3. CÔNG VIỆC (DỰ ÁN) - CÙNG KÍCH THƯỚC VÀ KIỂU DÁNH VỚI CÁC NÚT KHÁC */}
      <button
        type="button"
        className={`mobile-bar-item ${activeTab === "projects" ? "active" : ""}`}
        onClick={handleGoToProjects}
        aria-label="Công Việc"
        title="Công Việc"
      >
        <div className="mobile-bar-icon-box">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="9" y1="8" x2="15" y2="8" />
            <line x1="9" y1="12" x2="17" y2="12" />
            <line x1="9" y1="16" x2="14" y2="16" />
          </svg>
        </div>
        <span className="mobile-bar-label">Công Việc</span>
      </button>

      {/* 4. TẬP LUYỆN */}
      <button
        type="button"
        className={`mobile-bar-item ${activeTab === "workout" ? "active" : ""}`}
        onClick={() => handleTabClick("workout")}
        aria-label="Tập luyện"
      >
        <div className="mobile-bar-icon-box">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
        </div>
        <span className="mobile-bar-label">Tập luyện</span>
      </button>

      {/* 5. HỒ SƠ */}
      <button
        type="button"
        className={`mobile-bar-item ${activeTab === "profile" ? "active" : ""}`}
        onClick={() => handleTabClick("profile")}
        aria-label="Hồ sơ"
      >
        <div className="mobile-bar-icon-box">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          {unreadCount > 0 && <span className="mobile-bar-dot"></span>}
        </div>
        <span className="mobile-bar-label">Hồ sơ</span>
      </button>
    </nav>
  );
};
