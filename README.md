# Ví Sinh Viên — Phiên bản Đa Tệp (Multi-file Architecture)

Ứng dụng web quản lý tài chính cá nhân cho sinh viên Việt Nam (Local-first, Zero-Data, Neumorphism Soft UI Light/Dark Mode, 6 chiếc lọ — 6 JARS).
 
## Cấu trúc thư mục

```text
vi-sinh-vien-web/
├── index.html                  # Khung HTML chính & thứ tự nạp module
├── css/
│   └── theme.css               # Hệ thống Design Tokens Neumorphism (Light/Dark + Cam san hô)
├── js/
│   ├── sixJarsService.js       # Engine 6 JARS thuần (chia tiền, làm tròn VNĐ, rollover, gợi ý hũ theo ghi chú)
│   ├── utils.js                # Định dạng tiền/ngày, tìm kiếm không dấu, parser số học thuần, sanitizer
│   ├── state.js                # Hằng số, khởi tạo Zero-Data, lưu trữ localStorage & migration
│   ├── finance.js              # Công thức tài chính (Safe-to-Spend, ngày hết tiền, giờ làm thêm, Simplify Debts, NLP)
│   ├── ui-helpers.js           # Toast, Modal, đổi Light/Dark, ẩn số dư, KPI count-up
│   ├── sample-data.js          # Dữ liệu mẫu dùng thử (chỉ kích hoạt chủ động từ Cài đặt)
│   ├── modals.js               # Modal Ghi giao dịch nhanh & Thiết lập chu cấp
│   ├── views/
│   │   ├── dashboard.js        # Màn hình Tổng quan
│   │   ├── transactions.js     # Màn hình Sổ giao dịch
│   │   ├── reports.js          # Màn hình Báo cáo & Biểu đồ
│   │   ├── wallets.js          # Màn hình Ví & Ngân sách
│   │   ├── jars.js             # Màn hình 6 chiếc lọ (6 JARS)
│   │   ├── social.js           # Màn hình Sổ nợ, Chia tiền VietQR & Điện nước phòng trọ
│   │   ├── habits.js           # Màn hình Chờ 72h, Mục tiêu & Hóa đơn định kỳ
│   │   └── settings.js         # Màn hình Cài đặt, Danh mục & Sao lưu JSON/CSV
│   └── app.js                  # Điều hướng, vòng lặp render & phím tắt (N, Esc)
└── tests/
    └── sixJarsService.test.js  # Bộ kiểm thử đơn vị (7/7 suite)
```

## Cách chạy cục bộ
- Mở trực tiếp `index.html` trên trình duyệt hiện đại, hoặc chạy máy chủ tĩnh:
  `npx serve .` hoặc `python3 -m http.server 8080` rồi truy cập `http://localhost:8080`.
- Chạy kiểm thử đơn vị:
  `node tests/sixJarsService.test.js`
