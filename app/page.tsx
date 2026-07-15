"use client";

import { useMemo, useState } from "react";
import { Check, ChevronDown, Copy, Heart, Search, Sparkles } from "lucide-react";

const categories = ["전체", "회계", "인사", "디자인", "마케팅", "홍보", "영업"] as const;
type Category = (typeof categories)[number];

const prompts = [
  { id: 1, category: "회계", title: "월간 손익 요약", description: "숫자 나열을 넘어 변동 원인과 다음 액션까지 정리합니다.", tags: ["보고서", "분석"], prompt: "당신은 IT 기업의 재무 분석가입니다. 아래 [월간 손익 데이터]를 전월 및 예산과 비교해 주세요. 1) 핵심 변동 3가지 2) 변동 원인 3) 다음 달 확인할 지표를 경영진이 3분 안에 읽을 수 있는 형식으로 작성하세요. 모르는 원인은 추정이라고 명시하세요.", uses: "1.2천" },
  { id: 2, category: "회계", title: "비용 품의 검토", description: "품의의 목적, 효과, 리스크를 빠짐없이 검토합니다.", tags: ["검토", "의사결정"], prompt: "아래 [비용 품의 내용]을 검토해 주세요. 사업 목적, 비용의 적정성, 기대 효과, 누락된 리스크, 추가 확인 질문으로 나누고 승인·조건부 승인·보류 중 하나를 권고하세요.", uses: "860" },
  { id: 3, category: "인사", title: "채용 공고 초안", description: "지원자가 실제 업무를 선명하게 이해하는 공고를 만듭니다.", tags: ["채용", "작성"], prompt: "[직무명], [팀의 미션], [주요 업무], [필수 역량], [우대 사항]을 바탕으로 채용 공고를 작성하세요. 과장된 표현은 피하고, 입사 후 3개월 내 기대 역할을 포함하세요. 포용적인 언어를 사용하세요.", uses: "2.1천" },
  { id: 4, category: "인사", title: "1:1 미팅 질문", description: "상태 확인부터 성장 대화까지 30분 흐름을 설계합니다.", tags: ["미팅", "팀 관리"], prompt: "[구성원 상황]을 고려해 30분 1:1 미팅 질문을 설계하세요. 체크인, 업무 장애물, 협업, 성장, 리더 지원 요청 순서로 구성하고 각 질문의 의도를 한 줄로 덧붙이세요.", uses: "980" },
  { id: 5, category: "디자인", title: "UX 리서치 요약", description: "인터뷰 기록에서 패턴과 기회 영역을 추출합니다.", tags: ["리서치", "인사이트"], prompt: "아래 [사용자 인터뷰 기록]을 사실과 해석을 구분해 분석하세요. 반복되는 행동, 주요 불편, 인용할 만한 발언, 제품 기회, 추가 검증이 필요한 가설을 표로 정리하세요.", uses: "1.5천" },
  { id: 6, category: "디자인", title: "디자인 리뷰 준비", description: "의견이 아닌 목표와 근거 중심의 리뷰 문서를 만듭니다.", tags: ["리뷰", "협업"], prompt: "[디자인 시안 설명]을 바탕으로 리뷰 문서를 작성하세요. 해결하려는 문제, 타깃 사용자, 핵심 설계 결정과 근거, 고민한 대안, 검토받고 싶은 질문을 명확히 구분하세요.", uses: "740" },
  { id: 7, category: "마케팅", title: "캠페인 브리프", description: "채널 실행 전 목표와 메시지를 한 장으로 정렬합니다.", tags: ["캠페인", "기획"], prompt: "[제품/서비스], [타깃], [캠페인 목표], [예산], [기간]을 바탕으로 캠페인 브리프를 작성하세요. 고객 인사이트, 핵심 메시지, 채널별 역할, KPI, 실험 항목을 포함하세요.", uses: "2.4천" },
  { id: 8, category: "마케팅", title: "콘텐츠 아이디어 10개", description: "하나의 주제를 여러 포맷과 퍼널 단계로 확장합니다.", tags: ["콘텐츠", "아이디어"], prompt: "[핵심 주제]를 인지도·관심·전환 단계별 콘텐츠 아이디어 10개로 확장하세요. 각 아이디어에 제목, 추천 포맷, 타깃의 질문, 기대 행동을 붙이세요. 서로 중복되지 않게 구성하세요.", uses: "3.1천" },
  { id: 9, category: "홍보", title: "보도자료 뼈대", description: "뉴스 가치가 먼저 보이는 보도자료 구조를 잡습니다.", tags: ["언론", "작성"], prompt: "[발표 내용], [근거 수치], [관계자 코멘트], [회사 소개]를 활용해 보도자료 초안을 작성하세요. 제목은 사실 중심으로, 첫 문단에 누가·무엇을·왜를 담고 확인되지 않은 표현은 사용하지 마세요.", uses: "1.1천" },
  { id: 10, category: "홍보", title: "이슈 대응 Q&A", description: "예상 질문과 일관된 답변 원칙을 미리 준비합니다.", tags: ["위기 대응", "Q&A"], prompt: "[이슈 개요]를 바탕으로 언론 및 고객이 물을 가능성이 높은 질문 12개와 답변 초안을 작성하세요. 확인된 사실, 현재 조치, 향후 계획을 구분하고 답할 수 없는 항목은 안전한 응답 원칙을 제안하세요.", uses: "690" },
  { id: 11, category: "영업", title: "고객 미팅 준비", description: "산업과 고객 맥락에 맞는 발견 질문을 준비합니다.", tags: ["미팅", "발견"], prompt: "[고객사], [산업], [참석자], [현재 파악한 과제]를 바탕으로 첫 미팅 계획을 만드세요. 가설, 발견 질문 8개, 보여줄 사례, 피해야 할 성급한 제안, 다음 단계 합의 항목을 포함하세요.", uses: "1.8천" },
  { id: 12, category: "영업", title: "후속 이메일", description: "미팅의 맥락과 다음 행동이 분명한 메일을 작성합니다.", tags: ["이메일", "후속"], prompt: "아래 [미팅 메모]를 바탕으로 고객 후속 이메일을 작성하세요. 논의한 목표와 과제, 합의 사항, 담당자별 다음 행동과 기한을 간결히 정리하고 압박감 없는 다음 미팅 제안을 포함하세요.", uses: "2.7천" },
] as const;

export default function Home() {
  const [active, setActive] = useState<Category>("전체");
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState<number[]>([]);
  const [copied, setCopied] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);

  const visible = useMemo(() => prompts.filter((item) => {
    const inCategory = active === "전체" || item.category === active;
    const text = `${item.title} ${item.description} ${item.tags.join(" ")} ${item.prompt}`.toLowerCase();
    return inCategory && text.includes(query.trim().toLowerCase());
  }), [active, query]);

  async function copyPrompt(id: number, prompt: string) {
    try {
      await navigator.clipboard.writeText(prompt);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = prompt;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }
    setCopied(id);
    window.setTimeout(() => setCopied(null), 1800);
  }

  return (
    <main>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Promptary 홈"><span className="brand-mark"><Sparkles size={17} /></span>Promptary</a>
        <div className="header-actions"><span className="count-label">업무 프롬프트 120+</span><button className="avatar" aria-label="내 프로필">SI</button></div>
      </header>

      <section className="intro" id="top">
        <p className="eyebrow">PROMPT LIBRARY FOR TEAMS</p>
        <h1>막막한 업무의 시작을<br />좋은 질문으로 바꿔보세요.</h1>
        <p className="lede">비개발 직군을 위해 검증된 실무 프롬프트를 모았습니다.<br className="desktop-only" /> 필요한 것을 찾고, 내 상황에 맞게 채워 바로 사용하세요.</p>
        <label className="search-box">
          <Search size={20} aria-hidden="true" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="어떤 업무를 도와드릴까요?" aria-label="프롬프트 검색" />
          <kbd>⌘ K</kbd>
        </label>
        <div className="chips" aria-label="직군 필터">
          {categories.map((category) => <button key={category} onClick={() => setActive(category)} className={active === category ? "active" : ""}>{category}</button>)}
        </div>
      </section>

      <section className="board-section" aria-labelledby="board-title">
        <div className="section-head"><div><p className="section-kicker">CURATED FOR YOUR WORK</p><h2 id="board-title">바로 쓰는 프롬프트</h2></div><p>{visible.length}개의 템플릿</p></div>
        {visible.length ? <div className="board">
          {visible.map((item) => {
            const isExpanded = expanded === item.id;
            const isFavorite = favorites.includes(item.id);
            return <article className={`prompt-card category-${item.category}`} key={item.id}>
              <div className="card-top"><span className="category-dot" /> <span>{item.category}</span><button className={`icon-button ${isFavorite ? "selected" : ""}`} onClick={() => setFavorites(isFavorite ? favorites.filter((id) => id !== item.id) : [...favorites, item.id])} aria-label={isFavorite ? `${item.title} 즐겨찾기 해제` : `${item.title} 즐겨찾기`}><Heart size={17} fill={isFavorite ? "currentColor" : "none"} /></button></div>
              <h3>{item.title}</h3><p className="description">{item.description}</p>
              <div className="tags">{item.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
              {isExpanded && <div className="prompt-preview">{item.prompt}</div>}
              <div className="card-footer"><button className="details" onClick={() => setExpanded(isExpanded ? null : item.id)}>내용 {isExpanded ? "접기" : "보기"}<ChevronDown size={15} className={isExpanded ? "rotate" : ""} /></button><span className="uses">{item.uses}회 사용</span></div>
              <button className={`copy-button ${copied === item.id ? "copied" : ""}`} onClick={() => copyPrompt(item.id, item.prompt)}>{copied === item.id ? <><Check size={17} />복사했어요</> : <><Copy size={17} />프롬프트 복사</>}</button>
            </article>;
          })}
        </div> : <div className="empty"><Search size={28} /><h3>일치하는 프롬프트가 없어요</h3><p>다른 키워드나 직군으로 찾아보세요.</p></div>}
      </section>
      <footer><span>Promptary</span><p>좋은 질문이 더 나은 일을 만듭니다.</p><p>© 2026 Promptary</p></footer>
    </main>
  );
}
