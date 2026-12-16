// Static, fictional teaching examples. No learner data or provider requests.
export const demoExamples = {
  audit: [
    {
      name: "Nhật ký đăng ký",
      context: "Một ứng dụng ghi lại mỗi lần học viên đăng ký thành công.",
      sample: 'logger.info("Đã đăng ký", { email, phone, courseId })',
      title: "Giảm dữ liệu cá nhân trong nhật ký",
      answer: "Để đếm lượt đăng ký theo khóa học, nhóm vận hành chỉ cần mã khóa và thời điểm. Email và số điện thoại khiến bản ghi chứa thêm dữ liệu cá nhân ngoài mục đích này.",
      steps: ["Giữ mã khóa học và loại sự kiện.", "Kiểm tra một bản ghi mẫu sau khi thay đổi."],
    },
    {
      name: "Thông báo lỗi",
      context: "Ứng dụng hiển thị nội dung lỗi kỹ thuật trực tiếp cho người học.",
      sample: "catch (error) {\n  showMessage(error.stack)\n}",
      title: "Tách thông báo cho người dùng và thông tin kỹ thuật",
      answer: "Chi tiết lỗi nội bộ thường khó hiểu và có thể chứa đường dẫn trên máy chủ. Một thông báo ngắn kèm mã hỗ trợ sẽ hữu ích hơn cho người học.",
      steps: ["Nêu thao tác chưa thành công và cách thử lại.", "Chỉ lưu chi tiết kỹ thuật cần thiết trong nhật ký hạn chế truy cập."],
    },
  ],
  logs: [
    {
      name: "Lịch sao lưu",
      context: "Hệ thống sao lưu mỗi ngày lúc 02 giờ. Đây là ba lần chạy gần nhất.",
      sample: "Thứ hai   02:00   Thành công\nThứ ba    02:00   Hết dung lượng\nThứ tư    02:00   Hết dung lượng",
      title: "Hai lần sao lưu gần nhất chưa hoàn thành",
      answer: "Bản sao thành công gần nhất trong mẫu là của thứ hai. Cần xác minh khả năng khôi phục trước khi coi bản này là điểm phục hồi đáng tin cậy.",
      steps: ["Kiểm tra dung lượng nơi lưu bản sao.", "Chạy lại tác vụ và thử khôi phục ở môi trường riêng."],
    },
    {
      name: "Đồng bộ lớp học",
      context: "Bản ghi của ba lớp trong cùng một đợt đồng bộ danh sách.",
      sample: "08:00   Lớp A   24/24\n08:02   Lớp B   18/20\n08:04   Lớp C   22/22",
      title: "Lớp B còn thiếu hai bản ghi",
      answer: "Đợt đồng bộ chỉ hoàn thành 64 trên 66 bản ghi. Chỉ nhìn thời điểm kết thúc sẽ bỏ qua hai bản ghi còn thiếu.",
      steps: ["Đối chiếu danh sách lớp B với nguồn gốc.", "Kiểm tra trùng lặp trước khi đồng bộ phần còn thiếu."],
    },
  ],
  cve: [
    {
      name: "Đối chiếu phiên bản",
      context: "Bản tin giả lập để học cách đọc phạm vi ảnh hưởng. Mã dưới đây không phải CVE thực.",
      sample: "DEMO-01 · Thư viện lịch học\nPhạm vi mẫu     2.0 – 2.3\nĐang dùng       2.2\nBản sửa         2.4",
      title: "Phiên bản 2.2 nằm trong phạm vi mẫu",
      answer: "Trong tình huống này, nhóm cần đánh giá việc cập nhật thư viện lịch học. Bản tin mô phỏng không cho biết tình trạng của bất kỳ sản phẩm thật nào.",
      steps: ["Xác nhận phiên bản trong bản triển khai.", "Thử bản sửa và kiểm tra chức năng lịch học trước khi phát hành."],
    },
    {
      name: "Kiểm tra bản sửa",
      context: "Bản tin giả lập thứ hai. Chỉ so sánh các số phiên bản trong ví dụ.",
      sample: "DEMO-02 · Bộ đọc tài liệu\nPhạm vi mẫu     1.0 – 1.5\nĐang dùng       1.7\nBản sửa         1.6",
      title: "Phiên bản 1.7 nằm ngoài phạm vi mẫu",
      answer: "Phiên bản đang dùng mới hơn mốc sửa 1.6. Kết luận này chỉ áp dụng cho bản tin giả lập đang xem.",
      steps: ["Lưu lại phiên bản đã đối chiếu.", "Khi làm việc thật, tra bản tin chính thức của nhà cung cấp."],
    },
  ],
  threat: [
    {
      name: "Chia sẻ bảng điểm",
      context: "Giảng viên gửi kết quả học tập qua cổng lớp học.",
      sample: "Giảng viên  →  Bảng điểm chung  →  Học viên\nDữ liệu cần bảo vệ · Điểm cá nhân",
      title: "STRIDE · Tiết lộ thông tin",
      answer: "Bảng điểm chung có thể làm lộ kết quả của người học khác. Cần giới hạn thông tin hiển thị theo vai trò của người xem.",
      steps: ["Mỗi học viên chỉ xem kết quả của mình.", "Định kỳ rà soát ai được quyền xuất toàn bộ bảng điểm."],
    },
    {
      name: "Duyệt chứng chỉ",
      context: "Phòng đào tạo cần giải thích được mỗi quyết định cấp chứng chỉ.",
      sample: "Hồ sơ  →  Phê duyệt  →  Chứng chỉ\nNhật ký hiện tại · Chỉ lưu kết quả cuối",
      title: "STRIDE · Khó xác nhận trách nhiệm",
      answer: "Kết quả cuối chưa cho biết ai đã duyệt và vào thời điểm nào. Điều này gây khó khăn khi cần xem xét lại một quyết định.",
      steps: ["Ghi nhận người duyệt, thời điểm và mã hồ sơ.", "Giới hạn quyền thay đổi nhật ký phê duyệt."],
    },
  ],
  chat: [
    {
      name: "Sao lưu dữ liệu",
      context: "Vì sao nên sao lưu lịch học?",
      title: "Để khôi phục lịch học khi cần",
      answer: "Nếu ai đó vô tình xóa lịch học, bản sao gần nhất giúp nhà trường khôi phục giờ và phòng học mà không phải nhập lại từ đầu.",
      steps: ["Chọn lịch sao lưu phù hợp với tần suất cập nhật.", "Thử khôi phục định kỳ để biết bản sao có dùng được hay không."],
    },
    {
      name: "Xác thực hai lớp",
      context: "Vì sao cần bước xác nhận thứ hai khi đăng nhập?",
      title: "Thêm một lớp bảo vệ tài khoản",
      answer: "Bước thứ hai yêu cầu một bằng chứng bổ sung, chẳng hạn xác nhận trên thiết bị của bạn. Chỉ biết mật khẩu sẽ chưa đủ để đăng nhập.",
      steps: ["Bật xác thực hai lớp trong phần bảo mật tài khoản.", "Cất mã khôi phục ở nơi riêng và an toàn."],
    },
    {
      name: "Quyền truy cập",
      context: "Khi nào nên cấp quyền xem thay vì quyền chỉnh sửa?",
      title: "Cấp quyền theo công việc cần làm",
      answer: "Bạn có thể chia sẻ lịch học ở chế độ chỉ xem cho cả lớp. Người phụ trách xếp lịch mới cần quyền thay đổi nội dung.",
      steps: ["Xác định ai thực sự cần sửa tài liệu.", "Thu hồi quyền chỉnh sửa khi nhiệm vụ kết thúc."],
    },
  ],
}
