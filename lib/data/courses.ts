import type { Course, StudyLevel } from "@/lib/types";
import { universities } from "@/lib/data/universities";

type Seed = Pick<Course, "id" | "name" | "universityId" | "level" | "field" | "tuitionPerYear" | "minGpa" | "minIelts"> &
  Partial<Course>;

const currencyOf: Record<string, string> = { CA: "CAD", AU: "AUD", US: "USD", UK: "GBP", NZ: "NZD" };

const base = (s: Seed): Course => ({
  durationMonths: 24,
  intakes: ["Tháng 9/2026", "Tháng 1/2027"],
  currency: "CAD",
  workExperienceYears: 0,
  scholarshipIds: [],
  studyMode: "On campus",
  overview:
    "Chương trình kết hợp học phần nền tảng và dự án thực tế theo học kỳ, có cố vấn học tập riêng cho sinh viên quốc tế.",
  curriculum: [
    "Học kỳ 1 — Nền tảng chuyên ngành và phương pháp học thuật",
    "Học kỳ 2 — Học phần chuyên sâu, bài tập nhóm theo tình huống doanh nghiệp",
    "Học kỳ 3 — Học phần tự chọn theo định hướng nghề",
    "Học kỳ cuối — Capstone project hoặc kỳ thực tập được đánh giá",
  ],
  careers: ["Chuyên viên phân tích", "Quản lý dự án cấp đầu vào", "Chuyên viên vận hành"],
  postStudy: "Thông tin làm việc sau tốt nghiệp phụ thuộc quy định di trú tại thời điểm nộp. Nền tảng không cam kết kết quả visa hay định cư.",
  requiredDocuments: [
    "Hộ chiếu",
    "Bảng điểm học thuật",
    "Bằng tốt nghiệp",
    "Chứng chỉ tiếng Anh",
    "CV",
    "Statement of Purpose",
    "Chứng minh tài chính",
  ],
  applicationDeadline: "15/06/2026",
  processingWeeks: 6,
  otherFees: [
    { label: "Phí xét hồ sơ", amount: 120 },
    { label: "Bảo hiểm y tế/năm", amount: 900 },
    { label: "Phí visa", amount: 235 },
  ],
  livingCostPerYear: 14000,
  faq: [
    { q: "Có thể nộp khi chưa có IELTS?", a: "Có. Bạn nộp hồ sơ trước và bổ sung chứng chỉ trước khi nhận thư mời chính thức, hoặc ghép khoá tiếng Anh." },
    { q: "Chương trình có kỳ thực tập không?", a: "Có học phần thực tập hoặc capstone ở học kỳ cuối, tuỳ chuyên ngành." },
  ],
  ...s,
});

const raw: Seed[] = [
  // Canada — Maple Ridge
  { id: "c-mr-cs", name: "Master of Computer Science (Applied AI)", universityId: "u-maple", level: "Master", field: "Information Technology", tuitionPerYear: 28500, minGpa: 7.2, minIelts: 6.5, durationMonths: 20, livingCostPerYear: 16800, scholarshipIds: ["s-maple-merit", "s-maple-tech"], careers: ["Machine Learning Engineer", "Data Engineer", "AI Product Analyst"] },
  { id: "c-mr-bus", name: "Bachelor of Business Administration", universityId: "u-maple", level: "Bachelor", field: "Business", tuitionPerYear: 22000, minGpa: 6.5, minIelts: 6.0, durationMonths: 48, livingCostPerYear: 16800, scholarshipIds: ["s-maple-merit"] },
  { id: "c-mr-data", name: "Postgraduate Diploma in Data Analytics", universityId: "u-maple", level: "Postgraduate Diploma", field: "Data Science", tuitionPerYear: 19800, minGpa: 6.0, minIelts: 6.0, durationMonths: 12, livingCostPerYear: 16800, scholarshipIds: ["s-maple-tech"] },
  { id: "c-mr-eng", name: "Master of Engineering Management", universityId: "u-maple", level: "Master", field: "Engineering", tuitionPerYear: 27000, minGpa: 7.0, minIelts: 6.5, workExperienceYears: 2, durationMonths: 18, livingCostPerYear: 16800 },
  // Canada — Lakefield
  { id: "c-lf-it", name: "Diploma in Software Development", universityId: "u-lakefield", level: "College", field: "Information Technology", tuitionPerYear: 15200, minGpa: 5.5, minIelts: 5.5, durationMonths: 24, livingCostPerYear: 15200, scholarshipIds: ["s-lake-entry"] },
  { id: "c-lf-log", name: "Diploma in Logistics & Supply Chain", universityId: "u-lakefield", level: "College", field: "Logistics & Supply Chain", tuitionPerYear: 14200, minGpa: 5.5, minIelts: 5.5, durationMonths: 24, livingCostPerYear: 15200, scholarshipIds: ["s-lake-entry"] },
  { id: "c-lf-nurse", name: "Practical Nursing Diploma", universityId: "u-lakefield", level: "College", field: "Nursing", tuitionPerYear: 17600, minGpa: 6.5, minIelts: 6.5, durationMonths: 24, livingCostPerYear: 15200 },
  // Canada — North Harbour
  { id: "c-nh-cs", name: "Bachelor of Computer Science", universityId: "u-northharbour", level: "Bachelor", field: "Information Technology", tuitionPerYear: 18200, minGpa: 6.2, minIelts: 6.0, durationMonths: 48, livingCostPerYear: 12500, scholarshipIds: ["s-nh-auto"] },
  { id: "c-nh-edu", name: "Master of Education (TESOL)", universityId: "u-northharbour", level: "Master", field: "Education", tuitionPerYear: 20500, minGpa: 6.8, minIelts: 6.5, durationMonths: 16, livingCostPerYear: 12500, scholarshipIds: ["s-nh-auto"] },
  // Australia — Southcross
  { id: "c-sc-ds", name: "Master of Data Science", universityId: "u-southcross", level: "Master", field: "Data Science", tuitionPerYear: 42000, minGpa: 7.5, minIelts: 6.5, durationMonths: 24, livingCostPerYear: 21000, currency: "AUD", scholarshipIds: ["s-sc-global", "s-sc-women"] },
  { id: "c-sc-nurse", name: "Master of Nursing Practice", universityId: "u-southcross", level: "Master", field: "Nursing", tuitionPerYear: 38500, minGpa: 7.0, minIelts: 7.0, durationMonths: 24, livingCostPerYear: 21000, currency: "AUD", scholarshipIds: ["s-sc-global"] },
  { id: "c-sc-eng", name: "Bachelor of Civil Engineering (Honours)", universityId: "u-southcross", level: "Bachelor", field: "Engineering", tuitionPerYear: 39000, minGpa: 7.4, minIelts: 6.5, durationMonths: 48, livingCostPerYear: 21000, currency: "AUD" },
  // Australia — Brightwater
  { id: "c-bw-found", name: "Foundation Program (Business & IT)", universityId: "u-brightwater", level: "Pathway/Foundation", field: "Business", tuitionPerYear: 16500, minGpa: 5.0, minIelts: 5.5, durationMonths: 12, livingCostPerYear: 18000, currency: "AUD", scholarshipIds: ["s-bw-path"] },
  { id: "c-bw-it", name: "Diploma of Information Technology", universityId: "u-brightwater", level: "College", field: "Information Technology", tuitionPerYear: 18200, minGpa: 5.5, minIelts: 5.5, durationMonths: 18, livingCostPerYear: 18000, currency: "AUD", scholarshipIds: ["s-bw-path"] },
  { id: "c-bw-hosp", name: "Diploma of Hospitality Management", universityId: "u-brightwater", level: "College", field: "Hospitality", tuitionPerYear: 17000, minGpa: 5.0, minIelts: 5.5, durationMonths: 18, livingCostPerYear: 18000, currency: "AUD" },
  // Australia — Fitzroy
  { id: "c-fz-mba", name: "Master of Business Administration (Evening)", universityId: "u-fitzroy", level: "Master", field: "Business", tuitionPerYear: 32000, minGpa: 6.8, minIelts: 6.5, workExperienceYears: 2, durationMonths: 18, livingCostPerYear: 22500, currency: "AUD", studyMode: "Hybrid", scholarshipIds: ["s-fz-pro"] },
  { id: "c-fz-mkt", name: "Master of Marketing & Communication", universityId: "u-fitzroy", level: "Master", field: "Marketing & Communication", tuitionPerYear: 29500, minGpa: 6.5, minIelts: 6.5, durationMonths: 18, livingCostPerYear: 22500, currency: "AUD", scholarshipIds: ["s-fz-pro"] },
  // US — Cascadia
  { id: "c-cs-cs", name: "Master of Science in Computer Science", universityId: "u-cascadia", level: "Master", field: "Information Technology", tuitionPerYear: 36000, minGpa: 7.3, minIelts: 6.5, durationMonths: 21, livingCostPerYear: 19500, currency: "USD", scholarshipIds: ["s-cas-stem"] },
  { id: "c-cs-mkt", name: "Bachelor of Marketing", universityId: "u-cascadia", level: "Bachelor", field: "Marketing & Communication", tuitionPerYear: 27500, minGpa: 6.5, minIelts: 6.0, durationMonths: 48, livingCostPerYear: 19500, currency: "USD" },
  // US — Hudsonvale
  { id: "c-hv-des", name: "Bachelor of Design (Interaction Design)", universityId: "u-hudsonvale", level: "Bachelor", field: "Design", tuitionPerYear: 24000, minGpa: 6.0, minIelts: 6.0, durationMonths: 48, livingCostPerYear: 18500, currency: "USD", scholarshipIds: ["s-hud-merit"], requiredDocuments: ["Hộ chiếu", "Bảng điểm học thuật", "Bằng tốt nghiệp", "Chứng chỉ tiếng Anh", "CV", "Statement of Purpose", "Portfolio", "Chứng minh tài chính"] },
  { id: "c-hv-soc", name: "Bachelor of Social Sciences", universityId: "u-hudsonvale", level: "Bachelor", field: "Social Sciences", tuitionPerYear: 21500, minGpa: 5.8, minIelts: 6.0, durationMonths: 48, livingCostPerYear: 18500, currency: "USD", scholarshipIds: ["s-hud-merit"] },
  // UK — Kingsmoor
  { id: "c-km-ai", name: "MSc Artificial Intelligence", universityId: "u-kingsmoor", level: "Master", field: "Data Science", tuitionPerYear: 25500, minGpa: 7.0, minIelts: 6.5, durationMonths: 12, livingCostPerYear: 13500, currency: "GBP", scholarshipIds: ["s-km-int"] },
  { id: "c-km-log", name: "MSc Global Supply Chain Management", universityId: "u-kingsmoor", level: "Master", field: "Logistics & Supply Chain", tuitionPerYear: 21000, minGpa: 6.5, minIelts: 6.5, durationMonths: 12, livingCostPerYear: 13500, currency: "GBP", scholarshipIds: ["s-km-int"] },
  { id: "c-km-health", name: "MSc Public Health", universityId: "u-kingsmoor", level: "Master", field: "Healthcare", tuitionPerYear: 22500, minGpa: 6.8, minIelts: 6.5, durationMonths: 12, livingCostPerYear: 13500, currency: "GBP" },
  // UK — Elmsgate
  { id: "c-em-fin", name: "MSc Finance & Investment", universityId: "u-elmsgate", level: "Master", field: "Business", tuitionPerYear: 30000, minGpa: 7.2, minIelts: 7.0, durationMonths: 12, livingCostPerYear: 16500, currency: "GBP", scholarshipIds: ["s-em-dean"] },
  { id: "c-em-eng", name: "English for Academic Purposes", universityId: "u-elmsgate", level: "English Language", field: "Other", tuitionPerYear: 9800, minGpa: 0, minIelts: 4.5, durationMonths: 6, livingCostPerYear: 16500, currency: "GBP" },
  // NZ — Te Whare
  { id: "c-tw-it", name: "Master of Information Technology", universityId: "u-tewhare", level: "Master", field: "Information Technology", tuitionPerYear: 26500, minGpa: 6.8, minIelts: 6.5, durationMonths: 18, livingCostPerYear: 15500, currency: "NZD", scholarshipIds: ["s-tw-pacific"] },
  { id: "c-tw-edu", name: "Bachelor of Education", universityId: "u-tewhare", level: "Bachelor", field: "Education", tuitionPerYear: 21000, minGpa: 6.0, minIelts: 6.5, durationMonths: 36, livingCostPerYear: 15500, currency: "NZD", scholarshipIds: ["s-tw-pacific"] },
  // NZ — Southern Pine
  { id: "c-sp-log", name: "Diploma in Freight & Logistics", universityId: "u-southernpine", level: "College", field: "Logistics & Supply Chain", tuitionPerYear: 15800, minGpa: 5.0, minIelts: 5.5, durationMonths: 18, livingCostPerYear: 13000, currency: "NZD", scholarshipIds: ["s-sp-region"] },
  { id: "c-sp-nurse", name: "Diploma in Enrolled Nursing", universityId: "u-southernpine", level: "College", field: "Nursing", tuitionPerYear: 18500, minGpa: 6.0, minIelts: 6.0, durationMonths: 18, livingCostPerYear: 13000, currency: "NZD", scholarshipIds: ["s-sp-region"] },
];

export const courses: Course[] = raw.map((r) => {
  const uni = universities.find((u) => u.id === r.universityId);
  const c = base(r);
  return { ...c, currency: r.currency ?? (uni ? currencyOf[uni.country] ?? "USD" : "USD") };
});

export const courseById = (id: string) => courses.find((c) => c.id === id);
export const coursesByUniversity = (uid: string) => courses.filter((c) => c.universityId === uid);

export const FIELDS = Array.from(new Set(courses.map((c) => c.field))).sort();
export const LEVELS: StudyLevel[] = [
  "High School",
  "Pathway/Foundation",
  "College",
  "Bachelor",
  "Postgraduate Diploma",
  "Master",
  "PhD",
  "English Language",
];
