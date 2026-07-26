export type CountryCode = "CA" | "AU" | "US" | "UK" | "NZ" | "KR" | "JP";

export type StudyLevel =
  | "High School"
  | "Pathway/Foundation"
  | "College"
  | "Bachelor"
  | "Postgraduate Diploma"
  | "Master"
  | "PhD"
  | "English Language";

export type VerificationTier =
  | "official-partner"
  | "platform-verified"
  | "identity-verified"
  | "unverified";

export type MatchBand = "safer" | "target" | "ambitious";

export interface University {
  id: string;
  name: string;
  shortName: string;
  country: CountryCode;
  city: string;
  type: "Public" | "Private" | "College" | "Polytechnic";
  founded: number;
  ranking?: string;
  students: number;
  internationalShare: number;
  tuitionMin: number;
  tuitionMax: number;
  acceptanceBand: MatchBand;
  campus: "Urban" | "Suburban" | "Multi-campus";
  accent: string;
  overview: string;
  keyFacts: { label: string; value: string }[];
  support: string[];
  accommodation: string;
  graduateOutcome: string;
  intakes: string[];
  scholarshipIds: string[];
  partnerAgentIds: string[];
  faq: { q: string; a: string }[];
  sponsored?: boolean;
}

export interface Course {
  id: string;
  name: string;
  universityId: string;
  level: StudyLevel;
  field: string;
  durationMonths: number;
  intakes: string[];
  tuitionPerYear: number;
  currency: string;
  minGpa: number;
  minIelts: number;
  workExperienceYears: number;
  scholarshipIds: string[];
  studyMode: "On campus" | "Hybrid";
  overview: string;
  curriculum: string[];
  careers: string[];
  postStudy: string;
  requiredDocuments: string[];
  applicationDeadline: string;
  processingWeeks: number;
  otherFees: { label: string; amount: number }[];
  livingCostPerYear: number;
  faq: { q: string; a: string }[];
  sponsored?: boolean;
}

export interface ServiceLine {
  name: string;
  included: boolean;
  price: string;
  paymentTiming: string;
  refund: string;
  note?: string;
}

export interface Agent {
  id: string;
  name: string;
  tagline: string;
  city: string;
  verification: VerificationTier;
  verificationChecks: { label: string; state: "verified" | "pending" | "not-provided"; date?: string; explains: string }[];
  lastVerified: string;
  rating: number;
  reviewCount: number;
  verifiedReviewShare: number;
  yearsActive: number;
  counsellors: number;
  applicationsSupported: number;
  countries: CountryCode[];
  fields: string[];
  levels: StudyLevel[];
  languages: string[];
  universityIds: string[];
  officialPartnerOf: string[];
  offices: string[];
  consultationModes: ("Online" | "Tại văn phòng" | "Điện thoại")[];
  responseHours: number;
  feeFrom: number | null;
  feeTo: number | null;
  feeVerified: boolean;
  about: string;
  services: ServiceLine[];
  insights: { label: string; value: string; source: string }[];
  serviceType: ("Tư vấn chọn trường" | "Nộp hồ sơ" | "Hỗ trợ visa" | "Luyện IELTS" | "Định hướng nghề")[];
  accent: string;
  sponsored?: boolean;
}

export interface Review {
  id: string;
  agentId: string;
  authorMasked: string;
  identityVerified: boolean;
  verifiedApplication: boolean;
  rating: number;
  destination: CountryCode;
  serviceUsed: string;
  date: string;
  text: string;
  helpful: number;
}

export interface Scholarship {
  id: string;
  name: string;
  universityId: string;
  amount: string;
  amountValue: number;
  deadline: string;
  level: StudyLevel[];
  criteria: string[];
  minGpa?: number;
  minIelts?: number;
}

export interface Article {
  id: string;
  title: string;
  category: "Hồ sơ" | "Cảnh báo" | "Tài chính" | "Visa" | "Cuộc sống";
  minutes: number;
  summary: string;
  body: string[];
}

export type ApplicationStatus =
  | "draft"
  | "documents"
  | "ready"
  | "submitted"
  | "review"
  | "info-requested"
  | "offer"
  | "unsuccessful"
  | "withdrawn";

export type DocumentStatus =
  | "not-started"
  | "uploaded"
  | "checking"
  | "accepted"
  | "revision"
  | "expired";

export interface AppDocument {
  id: string;
  name: string;
  why: string;
  formats: string;
  maxSizeMb: number;
  template?: string;
  status: DocumentStatus;
  fileName?: string;
  uploadedAt?: string;
  version: number;
  feedback?: string;
}

export interface StageItem {
  key: string;
  name: string;
  owner: "Bạn" | "Agent" | "Trường";
  state: "done" | "active" | "todo";
  startDate?: string;
  dueDate?: string;
  doneDate?: string;
  actions: string[];
  note?: string;
}

export interface ActivityItem {
  id: string;
  at: string;
  actor: string;
  text: string;
}

export interface Application {
  id: string;
  courseId: string;
  intake: string;
  mode: "self" | "agent";
  agentId?: string;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt: string;
  nextAction: string;
  deadline: string;
  stages: StageItem[];
  documents: AppDocument[];
  activity: ActivityItem[];
  offer?: {
    tuition: number;
    scholarship: number;
    deposit: number;
    durationMonths: number;
    livingCost: number;
    conditions: string[];
    acceptBy: string;
  };
}

export interface Message {
  id: string;
  from: "me" | "agent";
  text: string;
  at: string;
  attachment?: string;
}

export interface Conversation {
  id: string;
  agentId: string;
  messages: Message[];
  meeting?: { at: string; mode: string };
}

export type NotificationKind =
  | "deadline"
  | "doc-accepted"
  | "doc-revision"
  | "message"
  | "consultation"
  | "status"
  | "info-request"
  | "scholarship"
  | "offer"
  | "profile";

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  at: string;
  read: boolean;
  href: string;
}

export interface StudyProfile {
  completed: boolean;
  role: string;
  forChild: boolean;
  name: string;
  countries: CountryCode[];
  undecidedCountry: boolean;
  level: StudyLevel | "Chưa quyết định";
  goals: string[];
  fields: string[];
  currentLevel: string;
  school: string;
  gpa: number | null;
  gpaUnknown: boolean;
  gradYear: string;
  major: string;
  workYears: number;
  englishTest: "IELTS" | "TOEFL" | "PTE" | "Duolingo" | "Chưa thi" | "Đang chuẩn bị";
  englishScore: number | null;
  englishDate: string;
  tuitionBudget: number | null;
  totalBudget: number | null;
  needScholarship: boolean;
  minScholarship: number;
  fundingSource: string;
  timeline: string;
  supportLevel: string;
  updatedAt: string;
}

export interface SavedItem {
  id: string;
  kind: "course" | "university" | "agent" | "scholarship" | "article";
  refId: string;
  note?: string;
  tags: string[];
  savedAt: string;
}
