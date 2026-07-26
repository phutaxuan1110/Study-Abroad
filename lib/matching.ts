import type { Agent, Course, StudyProfile, University } from "@/lib/types";
import { universityById } from "@/lib/data/universities";
import { agents } from "@/lib/data/agents";
import { courses } from "@/lib/data/courses";

export type Verdict = "match" | "improve" | "unknown";

export interface Criterion {
  label: string;
  weight: number;
  score: number; // 0..1
  verdict: Verdict;
  detail: string;
}

export interface MatchResult {
  score: number; // 0..100
  criteria: Criterion[];
  band: "best" | "consider" | "improve";
}

const clamp = (n: number) => Math.max(0, Math.min(1, n));

export function courseMatch(course: Course, p: StudyProfile): MatchResult {
  const uni = universityById(course.universityId);
  const criteria: Criterion[] = [];

  // Academic eligibility 25%
  if (p.gpa == null) {
    criteria.push({ label: "Điều kiện học thuật", weight: 25, score: 0.5, verdict: "unknown", detail: `Chương trình yêu cầu GPA khoảng ${course.minGpa}/10. Bạn chưa cung cấp GPA.` });
  } else {
    const diff = p.gpa - course.minGpa;
    const score = clamp(0.5 + diff / 2);
    criteria.push({
      label: "Điều kiện học thuật",
      weight: 25,
      score,
      verdict: diff >= 0 ? "match" : "improve",
      detail:
        diff >= 0
          ? `GPA ${p.gpa}/10 đạt yêu cầu ${course.minGpa}/10.`
          : `GPA ${p.gpa}/10 thấp hơn yêu cầu ${course.minGpa}/10 khoảng ${Math.abs(diff).toFixed(1)} điểm.`,
    });
  }

  // English 20%
  if (p.englishScore == null) {
    criteria.push({ label: "Điều kiện tiếng Anh", weight: 20, score: 0.4, verdict: "unknown", detail: `Yêu cầu IELTS ${course.minIelts} hoặc tương đương. Bạn chưa có điểm.` });
  } else {
    const diff = p.englishScore - course.minIelts;
    criteria.push({
      label: "Điều kiện tiếng Anh",
      weight: 20,
      score: clamp(0.5 + diff),
      verdict: diff >= 0 ? "match" : "improve",
      detail:
        diff >= 0
          ? `Điểm ${p.englishScore} đạt yêu cầu ${course.minIelts}.`
          : `Điểm ${p.englishScore} thấp hơn yêu cầu ${course.minIelts} khoảng ${Math.abs(diff).toFixed(1)}.`,
    });
  }

  // Budget 20%
  if (p.tuitionBudget == null) {
    criteria.push({ label: "Ngân sách", weight: 20, score: 0.5, verdict: "unknown", detail: "Bạn chưa nhập ngân sách học phí mỗi năm." });
  } else {
    const ratio = course.tuitionPerYear / p.tuitionBudget;
    criteria.push({
      label: "Ngân sách",
      weight: 20,
      score: clamp(1.4 - ratio),
      verdict: ratio <= 1.05 ? "match" : "improve",
      detail:
        ratio <= 1.05
          ? `Học phí ${course.tuitionPerYear.toLocaleString("vi-VN")} ${course.currency}/năm nằm trong ngân sách bạn đặt ra.`
          : `Học phí cao hơn ngân sách khoảng ${Math.round((ratio - 1) * 100)}%.`,
    });
  }

  // Field 15%
  const fieldHit = p.fields.length === 0 || p.fields.includes(course.field);
  criteria.push({
    label: "Ngành học",
    weight: 15,
    score: fieldHit ? 1 : 0.35,
    verdict: fieldHit ? "match" : "improve",
    detail: fieldHit ? `Thuộc nhóm ngành bạn quan tâm (${course.field}).` : `Ngành ${course.field} không nằm trong nhóm bạn chọn.`,
  });

  // Destination 10%
  const destHit = p.undecidedCountry || p.countries.length === 0 || (uni ? p.countries.includes(uni.country) : false);
  criteria.push({
    label: "Quốc gia",
    weight: 10,
    score: destHit ? 1 : 0.3,
    verdict: destHit ? "match" : "improve",
    detail: destHit ? `${uni?.city}, ${countryName(uni?.country)} phù hợp lựa chọn của bạn.` : `${countryName(uni?.country)} không nằm trong danh sách quốc gia bạn chọn.`,
  });

  // Intake 10%
  const intakeHit = course.intakes.length > 0;
  criteria.push({
    label: "Kỳ nhập học",
    weight: 10,
    score: intakeHit ? 0.9 : 0.4,
    verdict: intakeHit ? "match" : "unknown",
    detail: `Kỳ gần nhất: ${course.intakes[0]}. Timeline bạn chọn: ${p.timeline || "chưa xác định"}.`,
  });

  const score = Math.round(criteria.reduce((s, c) => s + c.score * c.weight, 0));
  return { score, criteria, band: score >= 78 ? "best" : score >= 58 ? "consider" : "improve" };
}

export function agentMatch(agent: Agent, p: StudyProfile): MatchResult {
  const criteria: Criterion[] = [];
  const destHit = p.countries.some((c) => agent.countries.includes(c));
  criteria.push({
    label: "Kinh nghiệm quốc gia",
    weight: 25,
    score: destHit ? 1 : p.undecidedCountry ? 0.6 : 0.2,
    verdict: destHit ? "match" : "improve",
    detail: destHit
      ? `Hỗ trợ ${agent.countries.map(countryName).join(", ")} — trùng với quốc gia bạn chọn.`
      : `Hỗ trợ ${agent.countries.map(countryName).join(", ")}, chưa trùng lựa chọn của bạn.`,
  });
  const fieldHit = p.fields.some((f) => agent.fields.includes(f));
  criteria.push({
    label: "Kinh nghiệm ngành",
    weight: 20,
    score: fieldHit ? 1 : 0.4,
    verdict: fieldHit ? "match" : "improve",
    detail: fieldHit ? `Có hồ sơ ngành ${p.fields.filter((f) => agent.fields.includes(f)).join(", ")}.` : `Chuyên môn chính: ${agent.fields.slice(0, 3).join(", ")}.`,
  });
  const vScore = agent.verification === "official-partner" ? 1 : agent.verification === "platform-verified" ? 0.85 : agent.verification === "identity-verified" ? 0.55 : 0.2;
  criteria.push({
    label: "Mức xác minh",
    weight: 20,
    score: vScore,
    verdict: vScore >= 0.85 ? "match" : vScore >= 0.5 ? "unknown" : "improve",
    detail: `Trạng thái hiện tại: ${agent.verification === "official-partner" ? "đối tác chính thức của trường" : agent.verification === "platform-verified" ? "đã xác minh bởi nền tảng" : agent.verification === "identity-verified" ? "chỉ xác minh danh tính" : "chưa xác minh"}.`,
  });
  const wantsFull = p.supportLevel.includes("toàn bộ");
  criteria.push({
    label: "Phạm vi dịch vụ",
    weight: 15,
    score: wantsFull ? (agent.serviceType.length >= 3 ? 1 : 0.6) : 0.85,
    verdict: "match",
    detail: `Dịch vụ: ${agent.serviceType.join(", ")}.`,
  });
  const feeOk = agent.feeFrom == null ? 0.4 : agent.feeFrom <= 20000000 ? 1 : 0.7;
  criteria.push({
    label: "Mức phí",
    weight: 10,
    score: feeOk,
    verdict: agent.feeFrom == null ? "unknown" : "match",
    detail: agent.feeFrom == null ? "Trung tâm chưa công bố mức phí trên nền tảng." : `Từ ${(agent.feeFrom / 1_000_000).toFixed(0)} triệu đồng${agent.feeVerified ? ", đã đối chiếu chứng từ" : ", do trung tâm tự khai"}.`,
  });
  criteria.push({
    label: "Địa điểm và ngôn ngữ",
    weight: 5,
    score: agent.languages.includes("Tiếng Việt") ? 1 : 0.5,
    verdict: "match",
    detail: `${agent.offices.join(", ")} • ${agent.languages.join(", ")}`,
  });
  criteria.push({
    label: "Tốc độ phản hồi",
    weight: 5,
    score: clamp(1 - agent.responseHours / 30),
    verdict: agent.responseHours <= 8 ? "match" : "improve",
    detail: `Trung bình ${agent.responseHours} giờ (dữ liệu tin nhắn 90 ngày).`,
  });

  const score = Math.round(criteria.reduce((s, c) => s + c.score * c.weight, 0));
  return { score, criteria, band: score >= 78 ? "best" : score >= 58 ? "consider" : "improve" };
}

export function countryName(c?: string) {
  switch (c) {
    case "CA": return "Canada";
    case "AU": return "Australia";
    case "US": return "Hoa Kỳ";
    case "UK": return "Vương quốc Anh";
    case "NZ": return "New Zealand";
    case "KR": return "Hàn Quốc";
    case "JP": return "Nhật Bản";
    default: return "Khác";
  }
}

export function rankedCourses(p: StudyProfile) {
  return courses
    .map((c) => ({ course: c, match: courseMatch(c, p) }))
    .sort((a, b) => b.match.score - a.match.score);
}

export function rankedAgents(p: StudyProfile) {
  return agents
    .map((a) => ({ agent: a, match: agentMatch(a, p) }))
    .sort((a, b) => b.match.score - a.match.score);
}

export function relatedCourses(course: Course, p: StudyProfile, limit = 4) {
  const uni = universityById(course.universityId);
  return courses
    .filter((c) => c.id !== course.id)
    .map((c) => {
      const cu = universityById(c.universityId);
      let weight = 0;
      const reasons: string[] = [];
      if (c.field === course.field) { weight += 3; reasons.push("cùng nhóm ngành"); }
      if (c.level === course.level) { weight += 2; reasons.push("cùng bậc học"); }
      const costDiff = (c.tuitionPerYear - course.tuitionPerYear) / course.tuitionPerYear;
      if (Math.abs(costDiff) < 0.25) { weight += 2; }
      if (cu && uni && cu.country !== uni.country) { weight += 1.5; reasons.push(`lựa chọn tại ${countryName(cu.country)}`); }
      if (Math.abs(c.minIelts - course.minIelts) <= 0.5) { weight += 1; }
      const costText = costDiff < -0.02 ? `chi phí thấp hơn ${Math.round(Math.abs(costDiff) * 100)}%` : costDiff > 0.02 ? `chi phí cao hơn ${Math.round(costDiff * 100)}%` : "chi phí tương đương";
      const ieltsText = c.minIelts === course.minIelts ? "yêu cầu IELTS tương đương" : `yêu cầu IELTS ${c.minIelts}`;
      return { course: c, weight, match: courseMatch(c, p), reason: `${capitalize(costText)} và ${ieltsText}${reasons.length ? `, ${reasons[0]}` : ""}.` };
    })
    .sort((a, b) => b.weight - a.weight || b.match.score - a.match.score)
    .slice(0, limit);
}

export function relatedUniversities(uni: University, all: University[]) {
  const pool = all.filter((u) => u.id !== uni.id);
  const withBand = pool.map((u) => ({
    uni: u,
    sameCountry: u.country === uni.country,
    tuitionGap: Math.abs((u.tuitionMin + u.tuitionMax) / 2 - (uni.tuitionMin + uni.tuitionMax) / 2),
  }));
  const pick = (band: University["acceptanceBand"], n: number) =>
    withBand
      .filter((x) => x.uni.acceptanceBand === band)
      .sort((a, b) => Number(b.sameCountry) - Number(a.sameCountry) || a.tuitionGap - b.tuitionGap)
      .slice(0, n)
      .map((x) => x.uni);
  return { safer: pick("safer", 3), similar: pick("target", 3), ambitious: pick("ambitious", 2) };
}

export function partnerAgents(universityId: string) {
  return agents.filter((a) => a.universityIds.includes(universityId));
}

export function relatedAgents(agent: Agent, limit = 3) {
  return agents
    .filter((a) => a.id !== agent.id)
    .map((a) => {
      let w = 0;
      if (a.countries.some((c) => agent.countries.includes(c))) w += 3;
      if (a.fields.some((f) => agent.fields.includes(f))) w += 2;
      if (a.city === agent.city) w += 1;
      if (a.feeFrom && agent.feeFrom && Math.abs(a.feeFrom - agent.feeFrom) < 8000000) w += 1.5;
      w += a.rating / 2;
      return { agent: a, w };
    })
    .sort((x, y) => y.w - x.w)
    .slice(0, limit)
    .map((x) => x.agent);
}

export function profileReadiness(p: StudyProfile) {
  const checks: { label: string; done: boolean; href: string }[] = [
    { label: "Chọn quốc gia mong muốn", done: p.countries.length > 0 || p.undecidedCountry, href: "/onboarding" },
    { label: "Chọn bậc học", done: p.level !== "Chưa quyết định", href: "/onboarding" },
    { label: "Chọn ngành học", done: p.fields.length > 0, href: "/onboarding" },
    { label: "Nhập GPA", done: p.gpa != null, href: "/profile" },
    { label: "Nhập điểm tiếng Anh", done: p.englishScore != null, href: "/profile" },
    { label: "Nhập ngân sách học phí", done: p.tuitionBudget != null, href: "/profile" },
    { label: "Nhập ngân sách tổng", done: p.totalBudget != null, href: "/profile" },
    { label: "Chọn thời gian nhập học", done: !!p.timeline && p.timeline !== "Chưa quyết định", href: "/onboarding" },
  ];
  const done = checks.filter((c) => c.done).length;
  return { percent: Math.round((done / checks.length) * 100), checks, missing: checks.filter((c) => !c.done) };
}

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
