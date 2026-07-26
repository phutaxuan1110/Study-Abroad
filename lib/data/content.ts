import type {
  Application,
  AppNotification,
  Article,
  Conversation,
  Review,
  Scholarship,
} from "@/lib/types";

export const scholarships: Scholarship[] = [
  { id: "s-maple-merit", name: "Maple Ridge Merit Award", universityId: "u-maple", amount: "CAD 6.000/năm", amountValue: 6000, deadline: "01/05/2026", level: ["Bachelor", "Master"], criteria: ["GPA từ 7.0/10", "Nộp hồ sơ trước hạn", "Không cần đơn riêng"], minGpa: 7.0 },
  { id: "s-maple-tech", name: "Maple Ridge Tech Futures Grant", universityId: "u-maple", amount: "CAD 10.000 một lần", amountValue: 10000, deadline: "15/04/2026", level: ["Master", "Postgraduate Diploma"], criteria: ["Ngành IT hoặc dữ liệu", "IELTS 6.5", "Bài luận 500 từ"], minGpa: 7.0, minIelts: 6.5 },
  { id: "s-lake-entry", name: "Lakefield International Entry Bursary", universityId: "u-lakefield", amount: "CAD 3.000 một lần", amountValue: 3000, deadline: "20/06/2026", level: ["College"], criteria: ["Sinh viên quốc tế năm nhất", "GPA từ 6.0/10"], minGpa: 6.0 },
  { id: "s-nh-auto", name: "North Harbour Automatic Entrance Award", universityId: "u-northharbour", amount: "CAD 4.500/năm", amountValue: 4500, deadline: "30/06/2026", level: ["Bachelor", "Master"], criteria: ["Tự động xét theo GPA", "GPA từ 6.5/10"], minGpa: 6.5 },
  { id: "s-sc-global", name: "Southcross Global Excellence", universityId: "u-southcross", amount: "20–50% học phí", amountValue: 12000, deadline: "31/03/2026", level: ["Master"], criteria: ["GPA từ 7.5/10", "IELTS 6.5", "Thư giới thiệu"], minGpa: 7.5, minIelts: 6.5 },
  { id: "s-sc-women", name: "Southcross Women in STEM Award", universityId: "u-southcross", amount: "AUD 15.000 một lần", amountValue: 15000, deadline: "28/02/2026", level: ["Master"], criteria: ["Ngành STEM", "GPA từ 7.0/10", "Bài luận"], minGpa: 7.0 },
  { id: "s-bw-path", name: "Brightwater Pathway Scholarship", universityId: "u-brightwater", amount: "AUD 4.000 một lần", amountValue: 4000, deadline: "10/07/2026", level: ["Pathway/Foundation", "College"], criteria: ["Ghi danh khoá Foundation hoặc Diploma", "IELTS 5.5"], minIelts: 5.5 },
  { id: "s-fz-pro", name: "Fitzroy Professional Advancement Grant", universityId: "u-fitzroy", amount: "AUD 8.000 một lần", amountValue: 8000, deadline: "15/05/2026", level: ["Master"], criteria: ["Từ 2 năm kinh nghiệm", "CV và thư giải trình"] },
  { id: "s-cas-stem", name: "Cascadia STEM International Award", universityId: "u-cascadia", amount: "USD 9.000/năm", amountValue: 9000, deadline: "01/02/2026", level: ["Master"], criteria: ["Ngành STEM", "GPA từ 7.3/10", "2 thư giới thiệu"], minGpa: 7.3 },
  { id: "s-hud-merit", name: "Hudsonvale Merit Scholarship", universityId: "u-hudsonvale", amount: "USD 7.000/năm", amountValue: 7000, deadline: "15/03/2026", level: ["Bachelor"], criteria: ["GPA từ 6.5/10", "Hoạt động ngoại khoá"], minGpa: 6.5 },
  { id: "s-km-int", name: "Kingsmoor International Scholarship", universityId: "u-kingsmoor", amount: "GBP 5.000 một lần", amountValue: 5000, deadline: "30/04/2026", level: ["Master"], criteria: ["GPA từ 7.0/10", "IELTS 6.5", "Nộp trước 30/4"], minGpa: 7.0, minIelts: 6.5 },
  { id: "s-em-dean", name: "Elmsgate Dean's Award", universityId: "u-elmsgate", amount: "GBP 7.500 một lần", amountValue: 7500, deadline: "20/03/2026", level: ["Master"], criteria: ["GPA từ 7.2/10", "IELTS 7.0", "Phỏng vấn"], minGpa: 7.2, minIelts: 7.0 },
  { id: "s-tw-pacific", name: "Te Whare Pacific Futures Award", universityId: "u-tewhare", amount: "NZD 6.000/năm", amountValue: 6000, deadline: "10/05/2026", level: ["Bachelor", "Master"], criteria: ["Hồ sơ khu vực châu Á – Thái Bình Dương", "GPA từ 6.5/10"], minGpa: 6.5 },
  { id: "s-sp-region", name: "Southern Pine Regional Bursary", universityId: "u-southernpine", amount: "NZD 2.500 một lần", amountValue: 2500, deadline: "25/06/2026", level: ["College"], criteria: ["Học tại campus Christchurch", "IELTS 5.5"], minIelts: 5.5 },
  { id: "s-open-vn", name: "Học bổng Hỗ trợ hồ sơ Việt Nam (mock)", universityId: "u-lakefield", amount: "50% phí xét hồ sơ", amountValue: 500, deadline: "31/08/2026", level: ["College", "Bachelor", "Master"], criteria: ["Hồ sơ tạo qua nền tảng", "Hoàn thành Study Profile"] },
];

export const scholarshipById = (id: string) => scholarships.find((s) => s.id === id);

const R = (
  id: string,
  agentId: string,
  rating: number,
  destination: Review["destination"],
  serviceUsed: string,
  date: string,
  text: string,
  verifiedApplication = true,
  helpful = 4,
): Review => ({
  id,
  agentId,
  authorMasked: id.endsWith("a") ? "Ẩn tên hiển thị" : "N. T. " + id.slice(-1).toUpperCase(),
  identityVerified: true,
  verifiedApplication,
  rating,
  destination,
  serviceUsed,
  date,
  text,
  helpful,
});

export const reviews: Review[] = [
  R("rv-01", "a-lanternedu", 5, "CA", "Nộp hồ sơ", "18/05/2026", "Biểu phí được gửi bằng văn bản trước khi ký, không phát sinh khoản nào ngoài hợp đồng. Hồ sơ Maple Ridge có thư mời sau 5 tuần."),
  R("rv-02", "a-lanternedu", 5, "CA", "Hỗ trợ visa", "02/05/2026", "Tư vấn viên hướng dẫn chuẩn bị chứng minh tài chính rất chi tiết, mỗi giấy tờ đều có file mẫu."),
  R("rv-03", "a-lanternedu", 4, "NZ", "Tư vấn chọn trường", "11/04/2026", "Được đề xuất ba trường theo ngân sách, có bảng so sánh học phí. Trừ điểm vì thời gian trả lời cuối tuần chậm hơn."),
  R("rv-04", "a-lanternedu", 5, "CA", "Nộp hồ sơ", "27/03/2026", "Trung tâm chủ động nhắc hạn bổ sung bảng điểm nên hồ sơ không bị trễ kỳ tháng 9.", true, 9),
  R("rv-05", "a-anchorpath", 5, "UK", "Nộp hồ sơ", "20/05/2026", "Phù hợp với người đi làm, hẹn tư vấn được vào buổi tối và toàn bộ trao đổi có ghi chú lại."),
  R("rv-06", "a-anchorpath", 4, "AU", "Định hướng nghề", "08/05/2026", "Phân tích khá thực tế về chi phí cơ hội khi nghỉ việc hai năm, không hứa hẹn định cư."),
  R("rv-07", "a-anchorpath", 4, "UK", "Nộp hồ sơ", "14/04/2026", "Hồ sơ được nhận xét hai vòng. Bản SOP cuối rõ ràng hơn nhiều so với bản tôi tự viết.", false),
  R("rv-08", "a-brightwing", 4, "AU", "Tư vấn chọn trường", "16/05/2026", "GPA của tôi chỉ 5.8 nên được hướng lộ trình Foundation rồi liên thông, giải thích rõ mất thêm một năm."),
  R("rv-09", "a-brightwing", 4, "NZ", "Nộp hồ sơ", "29/04/2026", "Phí thấp hơn nhiều trung tâm khác, bù lại phải tự chuẩn bị bản dịch giấy tờ."),
  R("rv-10", "a-brightwing", 3, "AU", "Nộp hồ sơ", "03/03/2026", "Chất lượng tư vấn tốt nhưng tôi phải nhắc hai lần mới nhận được lịch hẹn.", true, 2),
  R("rv-11", "a-northstar", 5, "US", "Hỗ trợ visa", "22/05/2026", "Buổi luyện phỏng vấn F-1 mô phỏng khá sát, có danh sách câu hỏi và nhận xét từng câu trả lời."),
  R("rv-12", "a-northstar", 5, "US", "Nộp hồ sơ", "09/05/2026", "Hai hồ sơ vào Cascadia và Hudsonvale đều được xử lý song song, mỗi tuần có báo cáo tiến độ."),
  R("rv-13", "a-northstar", 4, "CA", "Tư vấn chọn trường", "17/04/2026", "Phí cao hơn mặt bằng chung, nhưng phạm vi dịch vụ ghi rõ từng dòng nên tôi biết mình trả cho việc gì."),
  R("rv-14", "a-mekongbridge", 4, "CA", "Nộp hồ sơ", "12/05/2026", "Đội ngũ nhỏ, làm việc trực tiếp với người phụ trách nên trao đổi nhanh. Chưa có nhiều trường đối tác.", true, 3),
  R("rv-15", "a-mekongbridge", 4, "AU", "Tư vấn chọn trường", "30/04/2026", "Tư vấn tận tình cho gia đình tôi ở Cần Thơ, có buổi gặp trực tiếp tại nhà văn hoá.", false),
  R("rv-16", "a-summitgate", 5, "UK", "Tư vấn chọn trường", "19/05/2026", "Hỗ trợ tìm ba học bổng phù hợp và lên timeline nộp theo từng hạn khác nhau."),
  R("rv-17", "a-summitgate", 4, "US", "Nộp hồ sơ", "06/04/2026", "Nhận xét bài luận học bổng rất kỹ. Phí dịch thuật là của bên thứ ba, được thông báo trước."),
  R("rv-18", "a-harborline", 4, "AU", "Nộp hồ sơ", "21/05/2026", "Chuyên điều dưỡng nên nắm rõ yêu cầu điểm thành phần IELTS 7.0 từng kỹ năng."),
  R("rv-19", "a-harborline", 3, "NZ", "Tư vấn chọn trường", "24/03/2026", "Thông tin đúng nhưng thời gian phản hồi trung bình hơn 10 giờ, cần kiên nhẫn.", false, 1),
  R("rv-20", "a-veritasedu", 5, "UK", "Nộp hồ sơ", "23/05/2026", "Thu phí theo ba giai đoạn, có hoá đơn từng lần. Hồ sơ Kingsmoor có kết quả sau 4 tuần."),
  R("rv-21", "a-veritasedu", 5, "UK", "Nhận xét SOP/CV", "15/05/2026", "Người nhận xét là cựu sinh viên cùng ngành nên góp ý rất cụ thể."),
  R("rv-22", "a-newleaf", 2, "AU", "Tư vấn chọn trường", "10/05/2026", "Được báo phí bằng lời nói, không có văn bản. Tôi đã dừng lại và chọn đơn vị khác.", false, 12),
  R("rv-23", "a-newleaf", 4, "AU", "Tư vấn chọn trường", "02/04/2026", "Tư vấn viên nhiệt tình nhưng hồ sơ trường đối tác còn ít.", false),
  R("rv-24", "a-orchidway", 4, "KR", "Nộp hồ sơ", "13/05/2026", "Hỗ trợ tốt phần khoá tiếng Hàn và giấy tờ dịch thuật.", true, 5),
];

export const reviewsByAgent = (agentId: string) => reviews.filter((r) => r.agentId === agentId);

export const articles: Article[] = [
  {
    id: "ar-scam",
    title: "Sáu dấu hiệu cảnh báo khi làm việc với trung tâm du học",
    category: "Cảnh báo",
    minutes: 6,
    summary: "Cách nhận biết cam kết không thực tế, phí không có hoá đơn và yêu cầu chuyển tiền ngoài hợp đồng.",
    body: [
      "Không có đơn vị nào bảo đảm được kết quả visa hoặc định cư. Mọi cam kết tuyệt đối đều là dấu hiệu cần dừng lại.",
      "Yêu cầu chuyển tiền vào tài khoản cá nhân, không hoá đơn, không hợp đồng ghi rõ phạm vi dịch vụ là rủi ro cao nhất.",
      "Hãy yêu cầu biểu phí bằng văn bản, ghi rõ khoản nào thuộc bên thứ ba như phí dịch thuật, phí xét hồ sơ, phí visa.",
      "Kiểm tra giấy phép kinh doanh và đối chiếu tên đơn vị với hồ sơ hợp tác mà họ công bố với trường.",
      "Giữ lại toàn bộ trao đổi. Trên nền tảng này, tin nhắn và hoạt động hồ sơ đều được ghi lại trong activity log.",
    ],
  },
  {
    id: "ar-sop",
    title: "Viết Statement of Purpose: cấu trúc bốn đoạn",
    category: "Hồ sơ",
    minutes: 8,
    summary: "Khung viết SOP theo động lực, năng lực, lý do chọn chương trình và kế hoạch sau tốt nghiệp.",
    body: [
      "Đoạn 1 — Nêu mục tiêu nghề nghiệp cụ thể, tránh mở bài cảm xúc chung chung.",
      "Đoạn 2 — Chứng minh năng lực bằng dự án, môn học, kết quả đo được.",
      "Đoạn 3 — Giải thích vì sao chọn đúng chương trình này: học phần, giảng viên, mô hình thực tập.",
      "Đoạn 4 — Kế hoạch sau tốt nghiệp, viết theo hướng nghề nghiệp thay vì hướng định cư.",
    ],
  },
  {
    id: "ar-lor",
    title: "Xin thư giới thiệu đúng cách",
    category: "Hồ sơ",
    minutes: 5,
    summary: "Chọn người viết, cung cấp thông tin nền và thời gian cần báo trước.",
    body: [
      "Chọn người từng trực tiếp đánh giá công việc hoặc bài tập của bạn, không nhất thiết là người có chức danh cao nhất.",
      "Gửi kèm CV, bảng điểm, mô tả chương trình và các điểm bạn muốn được nhấn mạnh.",
      "Báo trước ít nhất ba tuần và nhắc lại một lần trước hạn một tuần.",
    ],
  },
  {
    id: "ar-budget",
    title: "Lập ngân sách du học năm đầu",
    category: "Tài chính",
    minutes: 7,
    summary: "Bảy nhóm chi phí thường bị bỏ sót khi tính tổng chi phí năm đầu.",
    body: [
      "Học phí thường chỉ chiếm 55–70% tổng chi phí năm đầu.",
      "Đừng bỏ sót: bảo hiểm y tế, phí visa, vé máy bay, đặt cọc nhà, phí xét hồ sơ, dịch thuật, chi phí thi lại chứng chỉ.",
      "Học bổng nên tính vào dòng giảm trừ, không tính vào thu nhập chắc chắn cho đến khi có thư xác nhận.",
    ],
  },
  {
    id: "ar-visa",
    title: "Chuẩn bị hồ sơ chứng minh tài chính",
    category: "Visa",
    minutes: 6,
    summary: "Loại giấy tờ thường được yêu cầu và các lỗi khiến hồ sơ bị hỏi thêm.",
    body: [
      "Yêu cầu cụ thể khác nhau theo quốc gia và thay đổi theo thời gian. Luôn đối chiếu với thông báo mới nhất của cơ quan cấp visa.",
      "Lỗi phổ biến: sao kê không thể hiện lịch sử số dư, nguồn tiền xuất hiện đột ngột, giấy tờ không có bản dịch công chứng.",
      "Nền tảng này không cung cấp tư vấn visa hay di trú mang tính pháp lý.",
    ],
  },
  {
    id: "ar-life",
    title: "Ba tháng đầu ở nước ngoài",
    category: "Cuộc sống",
    minutes: 5,
    summary: "Việc cần làm tuần đầu: mã số thuế, tài khoản ngân hàng, thẻ đi lại, đăng ký y tế.",
    body: [
      "Tuần 1 — Đăng ký nhập học, lấy thẻ sinh viên, mở tài khoản ngân hàng, đăng ký SIM.",
      "Tuần 2–4 — Đăng ký bảo hiểm y tế, tìm nhà dài hạn nếu đang ở tạm, làm quen hệ thống giao thông.",
      "Tháng 2–3 — Tham gia câu lạc bộ, tìm việc làm thêm trong giới hạn giờ cho phép.",
    ],
  },
];

export const articleById = (id: string) => articles.find((a) => a.id === id);

const today = "2026-07-26";

export const seedApplications: Application[] = [
  {
    id: "app-1001",
    courseId: "c-mr-cs",
    intake: "Tháng 9/2026",
    mode: "agent",
    agentId: "a-lanternedu",
    status: "documents",
    createdAt: "2026-06-14",
    updatedAt: "2026-07-24",
    nextAction: "Tải lên bảng điểm học kỳ gần nhất",
    deadline: "2026-08-05",
    stages: [
      { key: "profile", name: "Xét hồ sơ cá nhân", owner: "Bạn", state: "done", startDate: "14/06/2026", doneDate: "16/06/2026", actions: [] },
      { key: "course", name: "Xác nhận khoá học", owner: "Agent", state: "done", startDate: "16/06/2026", doneDate: "18/06/2026", actions: [] },
      { key: "docs", name: "Chuẩn bị tài liệu", owner: "Bạn", state: "active", startDate: "18/06/2026", dueDate: "05/08/2026", actions: ["Tải bảng điểm mới nhất", "Ký bản SOP đã chỉnh sửa"], note: "Còn 2 tài liệu cần xử lý." },
      { key: "agent-review", name: "Agent kiểm tra hồ sơ", owner: "Agent", state: "todo", dueDate: "10/08/2026", actions: [] },
      { key: "ready", name: "Sẵn sàng nộp", owner: "Bạn", state: "todo", actions: [] },
      { key: "submitted", name: "Đã nộp cho trường", owner: "Agent", state: "todo", actions: [] },
      { key: "institution", name: "Trường xét hồ sơ", owner: "Trường", state: "todo", actions: [] },
      { key: "extra", name: "Yêu cầu bổ sung", owner: "Trường", state: "todo", actions: [] },
      { key: "decision", name: "Nhận kết quả", owner: "Trường", state: "todo", actions: [] },
      { key: "accept", name: "Chấp nhận thư mời", owner: "Bạn", state: "todo", actions: [] },
      { key: "visa", name: "Chuẩn bị visa", owner: "Bạn", state: "todo", actions: [] },
    ],
    documents: [],
    activity: [
      { id: "ac-1", at: "24/07/2026 09:12", actor: "Lantern Education", text: "Đã nhận xét Statement of Purpose, yêu cầu chỉnh đoạn kế hoạch nghề nghiệp." },
      { id: "ac-2", at: "20/07/2026 15:40", actor: "Bạn", text: "Tải lên Statement of Purpose phiên bản 2." },
      { id: "ac-3", at: "18/06/2026 10:02", actor: "Lantern Education", text: "Xác nhận khoá học và kỳ nhập học tháng 9/2026." },
    ],
  },
  {
    id: "app-1002",
    courseId: "c-km-log",
    intake: "Tháng 1/2027",
    mode: "self",
    status: "submitted",
    createdAt: "2026-05-02",
    updatedAt: "2026-07-18",
    nextAction: "Chờ trường phản hồi, dự kiến trước 15/08/2026",
    deadline: "2026-08-15",
    stages: [
      { key: "profile", name: "Xét hồ sơ cá nhân", owner: "Bạn", state: "done", doneDate: "04/05/2026", actions: [] },
      { key: "course", name: "Xác nhận khoá học", owner: "Bạn", state: "done", doneDate: "06/05/2026", actions: [] },
      { key: "docs", name: "Chuẩn bị tài liệu", owner: "Bạn", state: "done", doneDate: "28/06/2026", actions: [] },
      { key: "agent-review", name: "Agent kiểm tra hồ sơ", owner: "Agent", state: "done", doneDate: "28/06/2026", actions: [], note: "Bỏ qua vì bạn chọn tự nộp." },
      { key: "ready", name: "Sẵn sàng nộp", owner: "Bạn", state: "done", doneDate: "02/07/2026", actions: [] },
      { key: "submitted", name: "Đã nộp cho trường", owner: "Bạn", state: "done", doneDate: "03/07/2026", actions: [] },
      { key: "institution", name: "Trường xét hồ sơ", owner: "Trường", state: "active", startDate: "03/07/2026", dueDate: "15/08/2026", actions: ["Theo dõi email từ trường"] },
      { key: "extra", name: "Yêu cầu bổ sung", owner: "Trường", state: "todo", actions: [] },
      { key: "decision", name: "Nhận kết quả", owner: "Trường", state: "todo", actions: [] },
      { key: "accept", name: "Chấp nhận thư mời", owner: "Bạn", state: "todo", actions: [] },
      { key: "visa", name: "Chuẩn bị visa", owner: "Bạn", state: "todo", actions: [] },
    ],
    documents: [],
    activity: [
      { id: "ac-4", at: "18/07/2026 08:30", actor: "Kingsmoor University", text: "Hồ sơ đang trong vòng xét của khoa." },
      { id: "ac-5", at: "03/07/2026 11:15", actor: "Bạn", text: "Đã nộp hồ sơ cho trường." },
    ],
  },
  {
    id: "app-1003",
    courseId: "c-lf-log",
    intake: "Tháng 1/2027",
    mode: "agent",
    agentId: "a-mekongbridge",
    status: "offer",
    createdAt: "2026-03-10",
    updatedAt: "2026-07-12",
    nextAction: "Quyết định trước hạn 20/08/2026",
    deadline: "2026-08-20",
    stages: [
      { key: "profile", name: "Xét hồ sơ cá nhân", owner: "Bạn", state: "done", doneDate: "12/03/2026", actions: [] },
      { key: "course", name: "Xác nhận khoá học", owner: "Agent", state: "done", doneDate: "15/03/2026", actions: [] },
      { key: "docs", name: "Chuẩn bị tài liệu", owner: "Bạn", state: "done", doneDate: "20/04/2026", actions: [] },
      { key: "agent-review", name: "Agent kiểm tra hồ sơ", owner: "Agent", state: "done", doneDate: "24/04/2026", actions: [] },
      { key: "ready", name: "Sẵn sàng nộp", owner: "Bạn", state: "done", doneDate: "26/04/2026", actions: [] },
      { key: "submitted", name: "Đã nộp cho trường", owner: "Agent", state: "done", doneDate: "28/04/2026", actions: [] },
      { key: "institution", name: "Trường xét hồ sơ", owner: "Trường", state: "done", doneDate: "20/06/2026", actions: [] },
      { key: "extra", name: "Yêu cầu bổ sung", owner: "Trường", state: "done", doneDate: "02/07/2026", actions: [], note: "Trường yêu cầu bản dịch bảng điểm, đã bổ sung." },
      { key: "decision", name: "Nhận kết quả", owner: "Trường", state: "done", doneDate: "12/07/2026", actions: [] },
      { key: "accept", name: "Chấp nhận thư mời", owner: "Bạn", state: "active", dueDate: "20/08/2026", actions: ["So sánh thư mời", "Đóng phí đặt cọc nếu chấp nhận"] },
      { key: "visa", name: "Chuẩn bị visa", owner: "Bạn", state: "todo", actions: [] },
    ],
    documents: [],
    activity: [
      { id: "ac-6", at: "12/07/2026 16:20", actor: "Lakefield Polytechnic", text: "Thư mời có điều kiện đã được cấp." },
      { id: "ac-7", at: "02/07/2026 09:05", actor: "Bạn", text: "Bổ sung bản dịch công chứng bảng điểm." },
    ],
    offer: {
      tuition: 14200,
      scholarship: 3000,
      deposit: 2000,
      durationMonths: 24,
      livingCost: 15200,
      conditions: ["Nộp bảng điểm cuối kỳ trước 01/12/2026", "IELTS tổng 5.5, không kỹ năng nào dưới 5.0"],
      acceptBy: "20/08/2026",
    },
  },
];

export const seedNotifications: AppNotification[] = [
  { id: "n-01", kind: "deadline", title: "Hạn bổ sung tài liệu còn 10 ngày", body: "Hồ sơ Master of Computer Science cần bảng điểm mới nhất trước 05/08/2026.", at: "26/07/2026 07:30", read: false, href: "/my-applyboard/app-1001" },
  { id: "n-02", kind: "doc-revision", title: "Statement of Purpose cần chỉnh sửa", body: "Lantern Education đề nghị viết lại đoạn kế hoạch nghề nghiệp cho cụ thể hơn.", at: "24/07/2026 09:12", read: false, href: "/documents" },
  { id: "n-03", kind: "message", title: "Lantern Education đã gửi tin nhắn", body: "Chị gửi em file mẫu bảng điểm dịch công chứng nhé.", at: "24/07/2026 09:05", read: false, href: "/messages" },
  { id: "n-04", kind: "offer", title: "Bạn có một thư mời mới", body: "Lakefield Polytechnic cấp thư mời có điều kiện, cần phản hồi trước 20/08/2026.", at: "12/07/2026 16:20", read: true, href: "/my-applyboard/app-1003" },
  { id: "n-05", kind: "scholarship", title: "Học bổng Maple Ridge Tech Futures sắp hết hạn", body: "Hạn nộp 15/04/2026 cho kỳ tới. Yêu cầu IELTS 6.5 và bài luận 500 từ.", at: "20/07/2026 08:00", read: true, href: "/courses/c-mr-cs" },
  { id: "n-06", kind: "doc-accepted", title: "Hộ chiếu đã được chấp nhận", body: "Bản scan hộ chiếu đạt yêu cầu định dạng và thời hạn.", at: "19/07/2026 14:22", read: true, href: "/documents" },
  { id: "n-07", kind: "status", title: "Hồ sơ Kingsmoor đổi trạng thái", body: "Trạng thái chuyển sang Trường xét hồ sơ.", at: "18/07/2026 08:30", read: true, href: "/my-applyboard/app-1002" },
  { id: "n-08", kind: "consultation", title: "Nhắc lịch tư vấn", body: "Buổi tư vấn trực tuyến với AnchorPath vào 10:00 ngày 29/07/2026.", at: "17/07/2026 10:00", read: true, href: "/messages" },
  { id: "n-09", kind: "info-request", title: "Trường yêu cầu bổ sung thông tin", body: "Lakefield Polytechnic cần bản dịch công chứng bảng điểm.", at: "02/07/2026 09:00", read: true, href: "/my-applyboard/app-1003" },
  { id: "n-10", kind: "profile", title: "Study Profile chưa hoàn thiện", body: "Thêm ngân sách tổng dự kiến để cải thiện độ chính xác của đề xuất.", at: "01/07/2026 07:45", read: true, href: "/profile" },
];

export const seedConversations: Conversation[] = [
  {
    id: "cv-1",
    agentId: "a-lanternedu",
    meeting: { at: "29/07/2026 10:00", mode: "Trực tuyến (Google Meet)" },
    messages: [
      { id: "m-1", from: "agent", text: "Chào bạn, mình là Thu Hà từ Lantern Education. Mình đã xem Study Profile của bạn cho khoá Master of Computer Science tại Maple Ridge.", at: "22/07/2026 09:10" },
      { id: "m-2", from: "me", text: "Chào chị. Em muốn hỏi tổng chi phí dịch vụ cho hồ sơ này là bao nhiêu?", at: "22/07/2026 09:22" },
      { id: "m-3", from: "agent", text: "Phí dịch vụ trọn gói của bên mình là 15–28 triệu tuỳ số trường. Bảng phí chi tiết theo từng dịch vụ có trong trang thông tin của trung tâm, phần Dịch vụ và phí. Phí dịch thuật là của đơn vị bên thứ ba, mình không thu hộ.", at: "22/07/2026 09:31" },
      { id: "m-4", from: "agent", text: "Mình gửi bạn file mẫu bảng điểm dịch công chứng nhé.", at: "24/07/2026 09:05", attachment: "mau-bang-diem-dich-cong-chung.pdf" },
    ],
  },
  {
    id: "cv-2",
    agentId: "a-anchorpath",
    meeting: { at: "31/07/2026 19:30", mode: "Điện thoại" },
    messages: [
      { id: "m-5", from: "me", text: "Em đang đi làm 4 năm ngành logistics, muốn học Master ở Anh trong 12 tháng. Anh chị tư vấn giúp em nên chọn Kingsmoor hay Elmsgate?", at: "20/07/2026 20:04" },
      { id: "m-6", from: "agent", text: "Với 4 năm kinh nghiệm và GPA 7.0, Kingsmoor là lựa chọn phù hợp hơn về học phí và tỉ lệ nhận. Elmsgate cạnh tranh hơn và yêu cầu IELTS 7.0. Mình có thể lập bảng so sánh hai trường để bạn xem trước buổi hẹn.", at: "20/07/2026 21:15" },
      { id: "m-7", from: "me", text: "Vâng anh chị lập giúp em. Ai sẽ trực tiếp xử lý hồ sơ của em ạ?", at: "21/07/2026 08:02" },
    ],
  },
  {
    id: "cv-3",
    agentId: "a-mekongbridge",
    messages: [
      { id: "m-8", from: "agent", text: "Thư mời có điều kiện của Lakefield đã về. Em xem kỹ hai điều kiện kèm theo và cho anh biết quyết định trước 20/08 nhé.", at: "12/07/2026 16:25" },
      { id: "m-9", from: "me", text: "Em cảm ơn anh. Phí đặt cọc 2.000 CAD nộp trực tiếp cho trường đúng không ạ?", at: "12/07/2026 17:40" },
      { id: "m-10", from: "agent", text: "Đúng rồi, em nộp trực tiếp qua cổng của trường. Bên anh không nhận hộ khoản này.", at: "12/07/2026 18:02" },
    ],
  },
];

export const SUGGESTED_QUESTIONS = [
  "Tổng chi phí dịch vụ là bao nhiêu?",
  "Dịch vụ nào đã bao gồm trong phí?",
  "Trung tâm có phải đối tác chính thức của trường không?",
  "Ai sẽ trực tiếp xử lý hồ sơ của tôi?",
  "Chính sách hoàn phí là gì?",
  "Thời gian xử lý dự kiến là bao lâu?",
];

export const DOCUMENT_LIBRARY: {
  name: string;
  why: string;
  formats: string;
  maxSizeMb: number;
  template?: string;
}[] = [
  { name: "Hộ chiếu", why: "Xác minh danh tính và thời hạn hiệu lực khi nộp hồ sơ và xin visa.", formats: "PDF, JPG, PNG", maxSizeMb: 5 },
  { name: "Bảng điểm học thuật", why: "Trường dùng để tính GPA quy đổi và xét điều kiện đầu vào.", formats: "PDF", maxSizeMb: 10, template: "Mẫu bảng điểm dịch công chứng" },
  { name: "Bằng tốt nghiệp", why: "Chứng minh bạn đã hoàn thành bậc học trước đó.", formats: "PDF, JPG", maxSizeMb: 5 },
  { name: "Chứng chỉ tiếng Anh", why: "Đối chiếu với yêu cầu tiếng Anh của chương trình.", formats: "PDF", maxSizeMb: 5 },
  { name: "CV", why: "Thể hiện kinh nghiệm làm việc và hoạt động liên quan đến ngành học.", formats: "PDF, DOCX", maxSizeMb: 5, template: "Mẫu CV học thuật một trang" },
  { name: "Statement of Purpose", why: "Giải thích động lực học và kế hoạch sau tốt nghiệp.", formats: "PDF, DOCX", maxSizeMb: 5, template: "Khung SOP bốn đoạn" },
  { name: "Thư giới thiệu", why: "Đánh giá từ giảng viên hoặc quản lý trực tiếp.", formats: "PDF", maxSizeMb: 5, template: "Mẫu thư giới thiệu" },
  { name: "Portfolio", why: "Bắt buộc với ngành thiết kế và kiến trúc.", formats: "PDF", maxSizeMb: 25 },
  { name: "Chứng minh tài chính", why: "Trường và cơ quan visa cần thấy khả năng chi trả học phí và sinh hoạt.", formats: "PDF", maxSizeMb: 10, template: "Danh mục giấy tờ tài chính" },
  { name: "Giấy tờ việc làm", why: "Xác nhận số năm kinh nghiệm khai trong hồ sơ.", formats: "PDF", maxSizeMb: 5 },
];

export const TODAY = today;
