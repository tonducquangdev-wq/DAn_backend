const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const User = require("../../Model/User");

// Hàm sinh JWT token
const generateToken = (userId) => {
    return jwt.sign(
        { id: userId }, 
        process.env.JWT_SECRET || "life_planner_secret_key_2026", 

        { expiresIn: "7d" }
    );
};

// Đăng ký tài khoản mới
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập đầy đủ Họ tên, Email và Mật khẩu"
            });
        }

        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!emailRegex.test(String(email).trim())) {
            return res.status(400).json({
                success: false,
                message: "Email không đúng định dạng hợp lệ (Ví dụ: name@gmail.com)"
            });
        }

        if (String(password).length < 6) {
            return res.status(400).json({
                success: false,
                message: "Mật khẩu phải có độ dài tối thiểu 6 ký tự"
            });
        }

        const cleanEmail = String(email).trim().toLowerCase();
        const existingUser = await User.findOne({ email: cleanEmail });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: "Email này đã được đăng ký trong hệ thống"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        const token = generateToken(user._id);

        const userData = user.toObject();
        delete userData.password;

        res.status(201).json({
            success: true,
            message: "Đăng ký tài khoản thành công",
            data: {
                user: userData,
                token
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Lỗi đăng ký: " + error.message
        });
    }
};

// Đăng nhập
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập Email và Mật khẩu"
            });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Email hoặc mật khẩu không chính xác"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Email hoặc mật khẩu không chính xác"
            });
        }

        const token = generateToken(user._id);
        const userData = user.toObject();
        delete userData.password;

        res.status(200).json({
            success: true,
            message: "Đăng nhập thành công",
            data: {
                user: userData,
                token
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Lỗi đăng nhập: " + error.message
        });
    }
};

// Đăng nhập dành riêng cho Cổng Quản Trị Viên (Admin Portal)
const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập Email và Mật khẩu Quản trị"
            });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Tài khoản hoặc mật khẩu Quản trị không chính xác"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Tài khoản hoặc mật khẩu Quản trị không chính xác"
            });
        }

        // Kiểm tra quyền Quản trị viên nghiêm ngặt
        if (user.role !== "admin") {
            return res.status(403).json({
                success: false,
                message: "Từ chối truy cập: Tài khoản của bạn không có quyền Quản Trị Viên (Admin)!"
            });
        }

        const token = generateToken(user._id);
        const userData = user.toObject();
        delete userData.password;

        res.status(200).json({
            success: true,
            message: "Đăng nhập Cổng Quản Trị thành công! Chào mừng Quản Trị Viên.",
            data: {
                user: userData,
                token
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Lỗi đăng nhập Quản trị: " + error.message
        });
    }
};

// Lấy thông tin cá nhân hiện tại
const getMe = async (req, res) => {
    try {
        res.status(200).json({
            success: true,
            data: req.user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Lỗi lấy thông tin người dùng: " + error.message
        });
    }
};

// Cập nhật thông tin & cài đặt cá nhân
const updateProfile = async (req, res) => {
    try {
        const { 
            name, email, theme_mode, language, 
            notify_events, notify_deadlines, notify_workouts, notify_sound, notify_lead_time
        } = req.body;

        const user = await User.findById(req.user._id);

        if (name) user.name = name;
        if (email) user.email = email;
        if (theme_mode) user.theme_mode = theme_mode;
        if (language) user.language = language;
        if (typeof notify_events === "boolean") user.notify_events = notify_events;
        if (typeof notify_deadlines === "boolean") user.notify_deadlines = notify_deadlines;
        if (typeof notify_workouts === "boolean") user.notify_workouts = notify_workouts;
        if (typeof notify_sound === "boolean") user.notify_sound = notify_sound;
        if (notify_lead_time !== undefined) user.notify_lead_time = Number(notify_lead_time) || 15;

        await user.save();

        const userData = user.toObject();
        delete userData.password;

        res.status(200).json({
            success: true,
            message: "Cập nhật thông tin cá nhân thành công",
            data: userData
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Lỗi cập nhật cá nhân: " + error.message
        });
    }
};

// Đổi mật khẩu
const changePassword = async (req, res) => {
    try {
        const { current_password, new_password } = req.body;

        if (!current_password || !new_password) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập mật khẩu hiện tại và mật khẩu mới"
            });
        }

        const user = await User.findById(req.user._id);
        const isMatch = await bcrypt.compare(current_password, user.password);
        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: "Mật khẩu hiện tại không đúng"
            });
        }

        user.password = await bcrypt.hash(new_password, 10);
        await user.save();

        res.status(200).json({
            success: true,
            message: "Đổi mật khẩu thành công"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Lỗi đổi mật khẩu: " + error.message
        });
    }
};

// Quên mật khẩu
    const forgotPassword = async (req, res) => {
        try {
            const { email } = req.body;
            if (!email) {
                return res.status(400).json({
                    success: false,
                    message: "Vui lòng nhập email"
                });
            }
            const user = await User.findOne({ email: email.trim().toLowerCase() });
            if (!user) {
                return res.status(200).json({
                    success: true,
                    message: "Nếu email này tồn tại trong hệ thống, chúng tôi sẽ gửi link reset mật khẩu đến địa chỉ của bạn"
                });
            }
            const resetToken = crypto.randomBytes(32).toString("hex");
            const resetTokenHash = crypto.createHash("sha256").update(resetToken).digest("hex");
            user.resetPasswordToken = resetTokenHash;
            user.resetPasswordExpires = Date.now() + 60 * 60 * 1000;
            await user.save();
            if (!process.env.GAS_WEB_APP_URL) {
                console.error("❌ Thiếu GAS_WEB_APP_URL (Google Apps Script Web App URL).");
                return res.status(500).json({
                    success: false,
                    message: "Máy chủ chưa cấu hình dịch vụ email. Vui lòng liên hệ quản trị viên."
                });
            }
            const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;
            const emailHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Quên mật khẩu - Life Planner</title>
</head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:'Plus Jakarta Sans',system-ui,-apple-system,Segoe UI,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;margin:40px auto;padding:0 20px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;border-radius:24px;box-shadow:0 20px 60px rgba(100,116,139,0.12),0 8px 24px rgba(100,116,139,0.08);overflow:hidden;">
          <tr>
            <td align="center" style="padding:32px 24px 20px 24px;background:#f1f5f9;">
              <div style="width:48px;height:48px;background:#ffffff;border-radius:14px;box-shadow:0 4px 12px rgba(100,116,139,0.15);display:inline-flex;align-items:center;justify-content:center;">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block;">
                  <path d="M3 12a9 9 0 0 1 9 9 9 9 0 0 0 9-9 9 9 0 0 0-9-9 9 9 0 0 0-9 9Z" />
                  <path d="M12 3v18M3 12h18" />
                </svg>
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px 32px 24px 32px;color:#1e293b;text-align:center;" width="100%">
              <h1 style="margin:0 0 12px 0;font-size:22px;font-weight:700;color:#0f172a;letter-spacing:-0.4px;">Quên Mật Khẩu</h1>
              <p style="margin:0 0 6px 0;font-size:15px;line-height:1.6;color:#64748b;">Chào mừng bạn quay lại Life Planner!</p>
              <p style="margin:0 0 24px 0;font-size:15px;line-height:1.6;color:#64748b;">Nhấn vào nút bên dưới để đặt lại mật khẩu (link hết hạn sau 1 giờ):</p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center">
                    <a href="${resetUrl}" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:14px 32px;border-radius:12px;box-shadow:0 10px 24px rgba(37,99,235,0.35);border:none;" target="_blank">
                      Đặt lại mật khẩu
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:24px 0 0 0;font-size:13px;line-height:1.6;color:#94a3b8;">Nếu bạn không yêu cầu, có thể bỏ qua email này.</p>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 28px;background:#f8fafc;border-top:1px solid #e2e8f0;color:#94a3b8;font-size:12px;line-height:1.5;text-align:center;">
              Life Planner • Trợ giúp quản lý cuộc sống &amp; học tập<br/>
              Nếu cần hỗ trợ, vui lòng phản hồi email này.<br/>
              © 2026 Life Planner. All rights reserved.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

            try {
                const gasResp = await fetch(process.env.GAS_WEB_APP_URL, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        to: user.email,
                        subject: "Quên mật khẩu - Life Planner",
                        html: emailHtml,
                        text: `Chào mừng bạn quay lại Life Planner! Nhấn vào link bên dưới để đặt lại mật khẩu (hết hạn 1 giờ):\n${resetUrl}\nNếu bạn không yêu cầu, có thể bỏ qua email này.`,
                    }),
                });
                const gasData = await gasResp.json().catch(() => null);
                if (!gasResp.ok || gasData?.success === false) {
                    console.error("❌ GAS lỗi:", gasData);
                    return res.status(500).json({
                        success: false,
                        message: "Gửi email thất bại: " + (gasData?.error || gasResp.statusText),
                    });
                }
            } catch (emailErr) {
                console.error("❌ Lỗi gọi Google Apps Script:", emailErr);
                return res.status(500).json({
                    success: false,
                    message: "Không thể kết nối đến dịch vụ email.",
                });
            }
            res.status(200).json({
                success: true,
                message: "Link reset mật khẩu đã được gửi đến email của bạn"
            });
        } catch (error) {
            console.error("❌ Lỗi quên mật khẩu:", error);
            res.status(500).json({
                success: false,
                message: "Lỗi quên mật khẩu: " + error.message
            });
        }
    };
    
    // Đổi mật khẩu qua token
    const resetPassword = async (req, res) => {
        try {
            const { token, password } = req.body;
            if (!token || !password) {
                return res.status(400).json({
                    success: false,
                    message: "Vui lòng nhập token và mật khẩu mới"
                });
            }
            const resetTokenHash = crypto.createHash("sha256").update(token).digest("hex");
            const user = await User.findOne({
                resetPasswordToken: resetTokenHash,
                resetPasswordExpires: { $gt: Date.now() }
            });
            if (!user) {
                return res.status(400).json({
                    success: false,
                    message: "Token không hợp lệ hoặc đã hết hạn"
                });
            }
            user.password = await bcrypt.hash(password, 10);
            user.resetPasswordToken = null;
            user.resetPasswordExpires = null;
            await user.save();
            res.status(200).json({
                success: true,
                message: "Đổi mật khẩu thành công"
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: "Lỗi đổi mật khẩu: " + error.message
            });
        }
    };
    
module.exports = {
    register,
    login,
    adminLogin,
    getMe,
    updateProfile,
    changePassword,
    forgotPassword,
    resetPassword
};