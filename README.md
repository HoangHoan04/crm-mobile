<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
  <img src=".github/assets/logo.svg" alt="THOHO CRM" height="72">
</picture>

# THOHO CRM Mobile

Ứng dụng di động của phân hệ **CRM** trong bộ THOHO ERP, dành cho nhân viên kinh doanh đi thị trường. Nhân viên chăm tiềm năng và cơ hội, lập báo giá, đi tuyến, check-in, lấy đơn cho nhà phân phối ngay trên điện thoại, kể cả khi mất mạng ở một số bước.

Viết bằng Expo SDK 57, React Native 0.86, Expo Router, TanStack Query, Zustand, React Hook Form và Zod.

- Máy chủ: [thoho-crm-api](https://github.com/HoangHoan04/crm-api)
- Trang quản trị cho văn phòng: [thoho-crm-admin](https://github.com/HoangHoan04/crm-admin)

## Màn hình

| Tab / màn hình                                       | Việc làm được                                                                                                                                                                                                                                                                                     |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hôm nay                                              | Số tiềm năng quá hạn liên hệ, tiềm năng mới, số thắng/cam kết/gia quyền tháng này, cơ hội sắp chốt 14 ngày, danh sách cần gọi ngay                                                                                                                                                                |
| Tiềm năng                                            | Danh sách của tôi, lọc theo trạng thái hoặc quá hạn, tìm kiếm, thêm mới (cảnh báo trùng điện thoại/email)                                                                                                                                                                                         |
| Chi tiết tiềm năng                                   | Gọi điện, Đã liên hệ, Đủ điều kiện, Nuôi dưỡng (chọn số ngày), Loại (chọn lý do), Chuyển đổi thành khách hàng + cơ hội                                                                                                                                                                            |
| Cơ hội                                               | Đang mở / thắng / thua, lọc theo giai đoạn, tổng và gia quyền                                                                                                                                                                                                                                     |
| Chi tiết cơ hội                                      | Chuyển giai đoạn, đổi ngày chốt (bắt buộc lý do), chốt thắng, chốt thua (bắt buộc lý do), lịch sử giai đoạn                                                                                                                                                                                       |
| Báo giá & đơn                                        | Báo giá của tôi, báo giá chờ tôi duyệt (cho trưởng nhóm/giám đốc), đơn hàng; lọc theo trạng thái                                                                                                                                                                                                  |
| Báo giá                                              | Tạo nhanh từ cơ hội (giá lấy theo bảng giá, thấy ngay tổng tiền và ai phải duyệt), gửi duyệt, duyệt/trả lại, đã gửi khách, khách chấp nhận/từ chối, lập đơn                                                                                                                                       |
| Đơn hàng                                             | Xem hàng đã giao, hạn mức nợ của khách, xác nhận đơn nháp, báo đơn bị tạm giữ                                                                                                                                                                                                                     |
| Khách hàng                                           | Của tôi / tất cả, chi tiết, gọi hoặc email người liên hệ, thêm người liên hệ, cơ hội và phiếu chăm sóc của khách                                                                                                                                                                                  |
| Đồng ý nhận quảng cáo (trong trang khách hàng)       | Trạng thái theo kênh SMS, gọi, email, Zalo; ghi đồng ý có nguồn, nội dung đã đọc cho khách và bằng chứng; rút đồng ý dừng gửi ngay                                                                                                                                                                |
| Đơn điểm bán (tab Báo giá & đơn)                     | Nhân viên đi tuyến lấy đơn cho nhà phân phối giao: chọn nhà phân phối, điểm bán của họ, hàng và giá; xác nhận hoặc hủy; báo ngoài địa bàn và vượt tồn. Mất mạng vẫn lấy đơn được: danh mục đã tải sẵn, đơn lưu trên máy và tự gửi sau                                                             |
| Phiếu yêu cầu (từ màn Hôm nay hoặc trang khách hàng) | Của tôi / chưa giao / quá hạn / đang mở; tiếp nhận phiếu mới; chi tiết có thời hạn phản hồi và giải quyết theo giờ làm việc, trả lời khách, ghi chú nội bộ, ghi lời khách, nhận phiếu, chờ khách (SLA tạm dừng), giải quyết, đánh giá, đóng, mở lại                                               |
| Việc cần làm (từ màn Hôm nay)                        | Hôm nay / quá hạn / sắp tới / đã xong; hoàn thành phải ghi kết quả; cơ hội còn mở phải hẹn việc kế tiếp                                                                                                                                                                                           |
| Gợi ý thứ tự ghé (trong Tuyến hôm nay)               | Xếp lại các điểm chưa ghé theo quãng đường ngắn                                                                                                                                                                                                                                                   |
| Tuyến hôm nay (từ màn Hôm nay)                       | Điểm cần ghé theo tuyến, check-in lấy vị trí trong giờ làm việc (ngoài giờ không lấy; xa hơn bán kính bị đánh dấu bất thường, không chặn), check-out có ghi nhận, tồn kho, đối thủ, ảnh chụp; mất mạng thì lưu trên máy và tự gửi khi có mạng, giữ giờ trên máy; gọi, chỉ đường, lấy đơn điểm bán |
| Công nợ & điểm (trong trang khách hàng)              | Hóa đơn còn nợ, quá hạn, điểm tích lũy, nhóm RFM; ghi lời khách hẹn trả. Phiếu thu do kế toán ghi                                                                                                                                                                                                 |
| Chỉ tiêu & hoa hồng (từ Tài khoản)                   | Tiến độ chỉ tiêu theo doanh số chốt / doanh thu / tiền thu; hoa hồng tạm tính của tôi theo từng khoản thu; xác nhận hoặc khiếu nại khi kỳ đã khóa                                                                                                                                                 |
| Đọc danh thiếp (trong Thêm tiềm năng)                | Chụp danh thiếp để điền sẵn tên, công ty, điện thoại, email; ô nào chưa chắc thì nhắc kiểm tra lại. Chỉ hiện khi công ty bật trợ lý AI                                                                                                                                                            |
| Thông báo (chuông góc phải màn Hôm nay)              | Tiềm năng mới giao, phiếu quá hạn, việc cần duyệt, đơn của nhà phân phối; chạm để mở đúng màn hình. Bản cài đã cấu hình EAS nhận thêm thông báo đẩy                                                                                                                                               |
| Tài khoản (biểu tượng góc phải màn Hôm nay)          | Thông tin đăng nhập, đổi mật khẩu, đăng xuất. Tài khoản mới dùng mật khẩu tạm phải đổi mật khẩu trước khi vào app                                                                                                                                                                                 |

Vai trò không có quyền bán hàng (như chăm sóc khách hàng) không thấy các khối số liệu bán hàng ở màn Hôm nay. Tài khoản chưa gắn nhân viên (ví dụ tài khoản quản trị) thì các danh sách "của tôi" hiển thị dữ liệu cả công ty.

## Khi mất mạng

Check-in, check-out kèm ảnh và đơn điểm bán được lưu trên máy, riêng cho từng tài khoản, rồi tự gửi lần lượt khi có mạng. Mỗi việc có mã riêng nên gửi lại không tạo trùng. Việc bị máy chủ từ chối được giữ lại kèm lý do. Các thao tác khác cần có mạng.

## Chạy trên máy

Cần Node.js và `thoho-crm-api` đang chạy.

```bash
cp .env.example .env     # EXPO_PUBLIC_API_URL = IP LAN của máy chạy thoho-crm-api, ví dụ http://192.168.1.10:4041
npm install --legacy-peer-deps
npx expo start           # quét QR bằng Expo Go, hoặc nhấn a / i / w
```

Trên điện thoại thật không dùng `localhost`: điện thoại và máy chạy API phải cùng mạng và dùng IP LAN.

Thông báo đẩy chỉ có ở bản cài đã cấu hình EAS. Việc cần làm tay trước khi chạy thật, dùng chung cho cả ba repo CRM: xem [VIEC_CAN_LAM_TAY.md](https://github.com/HoangHoan04/crm-api/blob/main/VIEC_CAN_LAM_TAY.md).

## Kiểm tra

```bash
npm run typecheck
npx expo export --platform android   # kiểm tra bundle build được
```

## Cấu trúc

```
app/                         # Expo Router: mỗi file là một màn hình
├── (tabs)/                  # Hôm nay, Tiềm năng, Cơ hội, Báo giá & đơn, Khách hàng
├── lead/, opportunity/, customer/, quotation/, order/, dist-order/, ticket/
├── activities, route, tickets, notifications, performance
└── login, password, change-password, account
src/
├── services/api.ts          # gọi API, tự làm mới phiên, báo lỗi tiếng Việt
├── services/offlineQueue.ts # hàng đợi khi mất mạng
├── services/offlineCache.ts # bản lưu tuyến và danh mục để mở khi mất mạng
├── services/push.ts         # đăng ký thông báo đẩy
├── store/auth.ts            # đăng nhập, đăng xuất, khôi phục phiên
├── hooks/                   # truy vấn và thao tác theo nghiệp vụ
├── components/              # thành phần giao diện
└── types/                   # kiểu dữ liệu
```

Ứng dụng gọi cùng API với thoho-crm-admin (`/api/admin/...`), gửi thêm header `x-client: mobile` để phiên trên điện thoại tách với phiên trên web.

## Các phân hệ khác trong bộ THOHO ERP

- Core Platform: [thoho-core-api](https://github.com/HoangHoan04/coreplatform-api), [thoho-core-admin](https://github.com/HoangHoan04/coreplatform-admin)
- HRM: [thoho-hrm-api](https://github.com/HoangHoan04/hrm-api), [thoho-hrm-admin](https://github.com/HoangHoan04/hrm-admin), [thoho-hrm-mobile](https://github.com/HoangHoan04/hrm-mobile)
- WMS: [thoho-wms-api](https://github.com/HoangHoan04/wms-api), [thoho-wms-admin](https://github.com/HoangHoan04/wms-admin)
