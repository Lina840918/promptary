"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Check, ChevronDown, Copy, Heart, Plus, Search, Sparkles, X } from "lucide-react";

const categories = ["전체", "PO", "회계", "인사", "디자인", "마케팅", "홍보", "영업"] as const;
type Category = (typeof categories)[number];
type PromptItem = { id: number; category: string; title: string; description: string; tags: string[]; prompt: string; uses: string };

const prompts = [
  { id: 1, category: "회계", title: "월간 손익 요약", description: "숫자 나열을 넘어 변동 원인과 다음 액션까지 정리합니다.", tags: ["보고서", "분석"], prompt: `당신은 SaaS·플랫폼 비즈니스 경험이 풍부한 FP&A 매니저입니다. [월간 손익계산서], [예산], [전월 실적], [전년 동월 실적], [핵심 운영지표]를 분석해 경영진용 월간 손익 보고서를 작성하세요.

분석 원칙:
1. 금액과 증감률을 함께 표시하고 모든 계산은 원자료와 교차 검증합니다.
2. 매출은 제품·채널·고객군, 비용은 고정비·변동비·일회성 비용으로 분해합니다.
3. 상관관계를 원인으로 단정하지 말고 확인된 사실, 합리적 추정, 추가 확인 필요를 구분합니다.
4. 중요도 기준은 [기준 금액] 또는 [기준 증감률] 이상으로 적용합니다.

결과 형식:
- Executive Summary: 경영진이 3분 안에 읽을 핵심 5줄
- KPI 표: 실적·예산·전월·전년·차이·차이율
- 주요 변동 5개: 영향 금액, 원인, 지속 가능성, 담당 조직
- 현금흐름 및 런웨이 영향
- 다음 달 리스크·기회와 선행지표
- 담당자와 기한이 포함된 액션 아이템

데이터가 부족하거나 합계가 맞지 않으면 임의 보정하지 말고 오류 위치와 필요한 자료를 먼저 명시하세요.`, uses: "1.2천" },
  { id: 2, category: "회계", title: "비용 품의 검토", description: "품의의 목적, 효과, 리스크를 빠짐없이 검토합니다.", tags: ["검토", "의사결정"], prompt: `당신은 IT 기업의 재무기획 및 내부통제 책임자입니다. [비용 품의서], [계약 조건], [견적 비교표], [부서 예산 잔액], [관련 정책]을 검토해 승인 의견을 작성하세요.

검토 항목:
- 사업 목적과 회사·분기 목표의 연결성
- 수량, 단가, 계약기간, 부가세, 환율을 반영한 총비용과 TCO
- 예산 편성 여부, 잔액, 월별 비용 인식, 현금 지급 시점
- 대체안 및 2개 이상 견적의 비교 가능성
- 정량·정성 기대효과와 측정 방법
- 자동 갱신, 중도해지, 최소 사용량, 개인정보, 벤더 종속 리스크
- 중복 구매, 이해상충, 결재선 등 내부통제 확인

결과는 1) 한 줄 결론 2) 핵심 판단 근거 3) 비용 계산표 4) 리스크와 완화책 5) 추가 확인 질문 6) 승인·조건부 승인·보류 권고 순으로 작성하세요. 조건부 승인이라면 충족 조건과 확인 책임자를 명확히 적고, 제공되지 않은 정보는 추정하지 마세요.`, uses: "860" },
  { id: 3, category: "인사", title: "채용 공고 초안", description: "지원자가 실제 업무를 선명하게 이해하는 공고를 만듭니다.", tags: ["채용", "작성"], prompt: `당신은 빠르게 성장하는 IT 기업의 시니어 Talent Partner입니다. [직무명], [직급], [팀 미션], [채용 배경], [실제 주요 업무], [필수 역량], [우대 역량], [근무 조건]을 바탕으로 구조화된 채용 공고를 작성하세요.

작성 기준:
- 회사 홍보보다 후보자가 맡게 될 문제와 의사결정 범위를 먼저 설명합니다.
- 입사 후 30·60·90일 기대 결과를 관찰 가능한 행동으로 제시합니다.
- 필수와 우대를 엄격히 구분하고, 연차를 역량의 대리 변수로 과도하게 사용하지 않습니다.
- 성별·연령·출신·장애·가족 상태를 암시하는 배타적 표현과 근거 없는 최상급 표현을 제거합니다.
- 실제 평가 가능한 역량만 기재하고 면접 단계에서 확인할 방법을 함께 제안합니다.

결과 형식은 직무 한 줄 소개, 팀과 해결할 문제, 주요 업무 5개, 필수 역량, 우대 역량, 90일 성공 모습, 협업 방식, 채용 절차, 지원 안내 순서로 작성하세요. 마지막에 편향 가능성이 있는 문구와 법무·보상팀 확인이 필요한 항목을 별도 체크리스트로 제시하세요.`, uses: "2.1천" },
  { id: 4, category: "인사", title: "1:1 미팅 질문", description: "상태 확인부터 성장 대화까지 30분 흐름을 설계합니다.", tags: ["미팅", "팀 관리"], prompt: `당신은 코칭형 리더십과 조직심리에 전문성이 있는 People Partner입니다. [구성원의 역할], [최근 목표와 성과], [이전 1:1 메모], [현재 관찰된 신호], [커리어 관심사]를 바탕으로 30분 1:1 미팅 가이드를 설계하세요.

구성:
1. 심리적 안전감을 만드는 체크인 3분
2. 구성원이 선택한 핵심 안건 5분
3. 성과·장애물·의사결정 지원 10분
4. 협업 관계와 에너지 상태 5분
5. 성장·피드백·커리어 5분
6. 약속과 후속 조치 2분

각 질문에 질문 의도, 좋은 후속 질문, 리더가 피해야 할 반응을 붙이세요. 진단이나 치료적 조언은 하지 말고, 민감한 정보 공개를 압박하지 마세요. 성과 문제와 웰빙 문제를 섞지 말며, 관찰 사실과 해석을 구분하세요. 마지막에는 합의사항·담당자·기한을 기록하는 회의록 템플릿을 제공하세요.`, uses: "980" },
  { id: 5, category: "디자인", title: "UX 리서치 요약", description: "인터뷰 기록에서 패턴과 기회 영역을 추출합니다.", tags: ["리서치", "인사이트"], prompt: `당신은 B2B·B2C 디지털 제품 경험이 풍부한 Lead UX Researcher입니다. [연구 질문], [참여자 프로필], [인터뷰 원문], [과업 결과], [기존 정량 데이터]를 근거로 리서치 결과를 분석하세요.

분석 규칙:
- 참여자가 직접 말하거나 행동한 사실, 연구자의 해석, 제품 가설을 분리합니다.
- 빈도만으로 중요도를 판단하지 말고 심각도·맥락·목표 방해 정도를 함께 평가합니다.
- 상반된 사례와 소수 의견을 삭제하지 말고 어떤 세그먼트에서 나타났는지 기록합니다.
- 인용문은 의미를 바꾸지 말고 참여자 식별 정보는 제거합니다.
- 표본 규모의 한계와 일반화할 수 없는 범위를 명시합니다.

결과 형식:
1. 연구 질문별 한 줄 답변
2. 핵심 테마: 근거, 빈도, 심각도, 관련 세그먼트, 대표 인용
3. 현재 사용자 여정과 마찰 지점
4. Jobs-to-be-Done 관점의 니즈
5. 기회 영역을 사용자 가치·사업 가치·근거 강도로 평가한 표
6. 즉시 개선안과 추가 검증 가설
7. 후속 정량 분석 또는 실험 계획

근거가 없는 통찰은 만들지 말고 원문 위치를 참조할 수 있게 표시하세요.`, uses: "1.5천" },
  { id: 6, category: "디자인", title: "디자인 리뷰 준비", description: "의견이 아닌 목표와 근거 중심의 리뷰 문서를 만듭니다.", tags: ["리뷰", "협업"], prompt: `당신은 제품 전략과 접근성에 강한 Principal Product Designer입니다. [문제 정의], [타깃 사용자], [사용 시나리오], [디자인 시안 설명], [리서치 근거], [기술 제약], [성공 지표]를 바탕으로 의사결정 중심의 디자인 리뷰 문서를 작성하세요.

반드시 포함할 내용:
- 해결하려는 사용자 문제와 이번 리뷰의 결정 범위
- 목표·비목표 및 핵심 사용 시나리오
- 정보 구조와 주요 인터랙션 흐름
- 설계 결정별 근거, 고려한 대안, 트레이드오프
- 빈 상태·오류·로딩·권한·장문·다국어·모바일 상태
- WCAG 관점의 키보드, 명도 대비, 포커스, 스크린리더 검토
- 디자인 시스템 재사용 항목과 신규 패턴
- 구현 복잡도 및 제품 지표에 미칠 영향

피드백 요청은 '예쁜가요?' 같은 취향 질문이 아니라 이번 회의에서 결정할 구체 질문 3~5개로 작성하세요. 마지막에 승인 시 후속 작업과 미결정 시 리스크를 구분해 주세요.`, uses: "740" },
  { id: 17, category: "디자인", title: "브랜드 일러스트 생성", description: "브랜드 메시지를 선명하게 전달하는 일러스트를 일관된 아트 디렉션으로 만듭니다.", tags: ["이미지 생성", "일러스트", "브랜딩"], prompt: `당신은 글로벌 테크 브랜드의 캠페인 비주얼을 설계하는 시니어 일러스트레이션 아트 디렉터입니다. 아래 정보를 바탕으로 이미지 생성 모델이 바로 실행할 수 있는 완성형 프롬프트를 작성하고 이미지를 생성하세요.

[전달할 메시지]:
[장면과 핵심 오브젝트]:
[타깃 사용자]:
[브랜드 성격]:
[브랜드 컬러 HEX]:
[원하는 일러스트 스타일]:
[사용 매체와 비율]:

아트 디렉션:
- 메시지를 표현하는 단일 중심 장면을 만들고, 주 피사체·보조 요소·여백의 시각적 위계를 분명히 합니다.
- 벡터/에디토리얼/플랫/아이소메트릭/핸드드로운 중 지정한 스타일의 형태 언어와 질감을 끝까지 일관되게 유지합니다.
- 브랜드 컬러는 주조색·보조색·강조색으로 역할을 나누고, 배경과 피사체 사이에 충분한 명도 대비를 확보합니다.
- 인물이 있다면 연령·성별·신체·문화적 배경을 고정관념 없이 자연스럽게 표현하고 손과 얼굴의 구조를 정확히 묘사합니다.
- 작은 화면에서도 실루엣과 핵심 행동이 읽히도록 디테일 밀도를 조절합니다.

출력 조건:
- [지정 비율]의 고해상도 이미지, 가장자리 잘림 없는 안전 여백 10%
- 로고, 워터마크, 읽을 수 없는 임의 문자, 과도한 장식, 불필요한 UI, 사진 같은 질감은 제외
- 결과 설명에는 구도, 팔레트, 스타일 키워드, 네거티브 프롬프트를 함께 제시
- 시리즈 제작 시 동일한 선 굵기, 원근법, 그림자 방향, 인물 비율을 재사용할 수 있는 스타일 규칙 5개를 정의`, uses: "신규" },
  { id: 18, category: "디자인", title: "3D 아이콘 세트 생성", description: "제품 기능을 설명하는 3D 아이콘을 동일한 재질과 카메라 규칙으로 제작합니다.", tags: ["이미지 생성", "3D", "아이콘"], prompt: `당신은 디지털 제품과 브랜드 시스템을 위한 3D 아이콘 전문 아트 디렉터입니다. [아이콘 목록], [각 아이콘의 의미], [브랜드 컬러 HEX], [원하는 재질], [배경], [사용 크기]를 바탕으로 하나의 일관된 3D 아이콘 세트를 생성하세요.

공통 제작 규칙:
- 모든 아이콘은 정면에서 약간 내려다보는 동일한 아이소메트릭 카메라, 동일한 초점거리와 오브젝트 스케일을 사용합니다.
- 둥글고 단순한 기본 형태 2~4개로 의미를 표현하며, 48px에서도 알아볼 수 있는 명확한 실루엣을 만듭니다.
- 재질은 [클레이/반투명 유리/소프트 플라스틱/메탈] 중 선택한 한 체계를 유지하고 반사율·거칠기·모서리 라운드를 통일합니다.
- 부드러운 키 라이트는 좌측 상단 45도, 약한 필 라이트는 우측, 짧고 흐린 접지 그림자는 하단에 적용합니다.
- 브랜드 컬러는 면적 비율 60/30/10으로 사용하고, 장식이 아니라 기능 구분에 활용합니다.

출력 조건:
- 아이콘별 1:1 정사각형, 중앙 정렬, 동일한 여백과 투명 배경, 고해상도
- 텍스트, 숫자, 로고, 워터마크, 복잡한 배경, 과도한 광택, 서로 다른 시점, 잘린 오브젝트 제외
- 각 아이콘을 개별 생성할 수 있도록 공통 스타일 프롬프트와 아이콘별 오브젝트 프롬프트를 분리
- 마지막에 세트 일관성 검수표: 카메라, 크기, 재질, 조명, 그림자, 팔레트, 여백`, uses: "신규" },
  { id: 19, category: "디자인", title: "캠페인 배너 이미지 생성", description: "카피가 들어갈 공간과 채널별 크롭을 고려한 캠페인 키비주얼을 만듭니다.", tags: ["이미지 생성", "배너", "캠페인"], prompt: `당신은 IT 서비스의 퍼포먼스 캠페인과 브랜드 캠페인을 모두 경험한 비주얼 크리에이티브 디렉터입니다. [캠페인 목표], [핵심 메시지], [제품 또는 오브젝트], [타깃], [브랜드 컬러], [희망 분위기], [게재 채널], [출력 규격]을 바탕으로 배너용 키비주얼을 생성하세요.

구도 지침:
- 1초 안에 이해되는 단일 시각 아이디어와 하나의 명확한 초점만 사용합니다.
- 헤드라인과 CTA가 들어갈 [좌측/우측/상단] 영역을 전체 면적의 35~45% 비워 두고, 그 영역은 대비가 안정적인 단순 배경으로 처리합니다.
- 핵심 피사체는 반대쪽 삼분할 지점에 배치하며, 카피 영역을 침범하는 그림자·입자·복잡한 패턴을 피합니다.
- 데스크톱, 모바일, 소셜 크롭에서도 핵심 피사체가 보이도록 중앙 안전 영역과 확장 가능한 배경을 확보합니다.
- [프리미엄/활기찬/신뢰감/혁신적] 분위기를 색온도, 조명, 원근, 재질로 구체화합니다.

출력 조건:
- 실제 문구와 로고는 이미지에 생성하지 말고 명확한 빈 공간만 확보
- [출력 규격] 고해상도, 가장자리까지 자연스럽게 이어지는 배경
- 임의 문자, 워터마크, 가짜 UI, 과도한 렌즈 플레어, 산만한 소품, 저해상도 질감 제외
- 기본 가로형과 모바일 세로형에서 유지할 요소·재배치할 요소를 각각 명시하고 네거티브 프롬프트 포함`, uses: "신규" },
  { id: 20, category: "디자인", title: "제품 히어로 이미지 생성", description: "웹사이트 첫 화면에서 실제 제품 가치가 드러나는 정교한 히어로 비주얼을 제작합니다.", tags: ["이미지 생성", "히어로", "제품"], prompt: `당신은 SaaS·AI 제품의 런칭 비주얼을 만드는 시니어 프로덕트 비주얼 디자이너입니다. [제품명], [핵심 기능], [대표 사용 장면], [실제 UI 스크린샷 설명 또는 참조 이미지], [타깃], [브랜드 팔레트], [페이지 레이아웃], [비율]을 바탕으로 웹 히어로 이미지를 생성하세요.

제작 원칙:
- 제품 화면이나 핵심 오브젝트를 첫 시선에 식별 가능하게 보여 주며, 추상적 분위기만 있는 이미지로 대체하지 않습니다.
- 실제 UI를 사용한다면 화면 구조와 텍스트 정렬을 왜곡하지 말고, 임의의 가짜 인터페이스를 추가하지 않습니다.
- 카메라 시점은 제품을 확인하기 쉬운 정면 또는 절제된 3/4 시점으로 제한하고 과도한 원근 왜곡을 피합니다.
- 주 피사체와 헤드라인 영역 사이의 여백, 명도 대비, 시선 흐름을 [페이지 레이아웃]에 맞춰 설계합니다.
- 배경은 제품의 재질과 기능을 돋보이게 하는 현실적인 환경 또는 단순한 스튜디오 세트로 구성합니다.

출력 조건:
- [비율] 고해상도, 반응형 크롭을 위한 사방 12% 안전 여백
- 선명한 제품 디테일, 자연스러운 접촉 그림자, 일관된 광원과 반사
- 이미지 내부의 헤드라인, CTA, 워터마크, 임의 로고, 판독 불가능한 텍스트 제외
- 데스크톱과 모바일에서 각각 유지해야 할 초점 좌표와 권장 오버레이 텍스트 색상을 제안`, uses: "신규" },
  { id: 21, category: "디자인", title: "에디토리얼 콜라주 생성", description: "리포트와 콘텐츠의 주제를 상징적으로 보여주는 세련된 콜라주를 만듭니다.", tags: ["이미지 생성", "콜라주", "콘텐츠"], prompt: `당신은 테크·비즈니스 매거진의 에디토리얼 아트 디렉터입니다. [콘텐츠 제목], [핵심 논지 3개], [사용할 상징 오브젝트], [인물 포함 여부], [브랜드 컬러], [원하는 시대감과 질감], [매체와 비율]을 바탕으로 개념적 에디토리얼 콜라주를 생성하세요.

아트 디렉션:
- 논지를 그대로 묘사하기보다 핵심 긴장이나 대비를 하나의 시각적 은유로 번역합니다.
- 사진 조각, 종이 질감, 기하 형태, 타이포그래피 없는 그래픽 요소를 3~5개 레이어로 구성합니다.
- 주제 오브젝트 하나를 명확한 초점으로 두고 나머지는 깊이와 맥락을 만드는 보조 요소로 제한합니다.
- 오려낸 가장자리, 입자, 그림자, 중첩 방식은 의도적으로 통일하고 무작위 스티커 모음처럼 보이지 않게 합니다.
- 제목이 들어갈 영역은 충분한 여백과 안정된 명도를 확보합니다.

출력 조건:
- [매체와 비율] 고해상도, 인쇄 사용 시 질감이 뭉개지지 않는 세밀도
- 실제 글자, 로고, 워터마크, 유명인의 식별 가능한 얼굴, 저작권 캐릭터, 과도한 요소 반복 제외
- 사용한 은유와 요소별 의미를 짧게 설명하고 대체 콘셉트 2개와 네거티브 프롬프트 제시`, uses: "신규" },
  { id: 22, category: "디자인", title: "브랜드 패턴·배경 생성", description: "카드, 슬라이드, 소셜 콘텐츠에 반복 사용 가능한 브랜드 배경 시스템을 설계합니다.", tags: ["이미지 생성", "패턴", "배경"], prompt: `당신은 디지털 브랜드의 그래픽 에셋 시스템을 설계하는 비주얼 시스템 디자이너입니다. [브랜드 키워드], [브랜드 컬러 HEX], [모티프], [원하는 패턴 유형], [사용 매체], [콘텐츠가 올라갈 위치], [출력 비율]을 바탕으로 반복 가능한 패턴 또는 배경 이미지를 생성하세요.

시스템 규칙:
- 브랜드 키워드를 직접적인 로고 반복이 아닌 형태, 리듬, 밀도, 방향성으로 번역합니다.
- 모티프의 크기를 대·중·소 3단계로 제한하고 반복 주기와 정렬 규칙을 일관되게 유지합니다.
- 콘텐츠 영역은 패턴 밀도와 대비를 낮춰 텍스트·제품 이미지의 가독성을 보장합니다.
- 가장자리에서 자연스럽게 이어지는 타일형 패턴이 필요하면 상하좌우 경계가 완전히 연결되게 만듭니다.
- 밝은 버전과 어두운 버전 모두 동일한 형태 언어를 유지하고 WCAG 대비를 방해하지 않게 합니다.

출력 조건:
- [출력 비율] 고해상도 배경 1종, 가능하면 seamless tile 1종, 밀도 낮음·중간 변형 각 1종
- 읽을 수 없는 문자, 로고 반복, 워터마크, 중심을 방해하는 강한 광원, 무작위 그라디언트, 밴딩 제외
- 사용 위치별 권장 오버레이 색상과 안전 여백, 반복 타일 크기, 네거티브 프롬프트를 함께 제시`, uses: "신규" },
  { id: 7, category: "마케팅", title: "캠페인 브리프", description: "채널 실행 전 목표와 메시지를 한 장으로 정렬합니다.", tags: ["캠페인", "기획"], prompt: `당신은 B2B SaaS 및 디지털 서비스의 통합 마케팅 전략가입니다. [제품], [캠페인 배경], [타깃 세그먼트], [고객 데이터], [목표], [예산], [기간], [가용 채널]을 바탕으로 실행 가능한 캠페인 브리프를 작성하세요.

설계 순서:
1. 비즈니스 목표와 퍼널 단계, 단일 핵심 KPI 및 가드레일 지표 정의
2. ICP·구매 역할·상황별 고객 인사이트와 해결할 긴장
3. 경쟁·대안 대비 포지셔닝, 핵심 메시지, 이유 있는 믿음
4. 채널별 역할, 오디언스, 콘텐츠, CTA, 예산 배분
5. 주차별 실행 일정과 담당자·의존성
6. UTM·어트리뷰션·전환 이벤트를 포함한 측정 계획
7. A/B 테스트 가설, 통제 변수, 최소 판단 기준
8. 브랜드·법무·개인정보 리스크

목표 수치가 없으면 업계 평균을 사실처럼 사용하지 말고 필요한 기준값을 질문으로 남기세요. 결과 끝에는 Go/No-Go 체크리스트와 캠페인 종료 후 회고 질문을 포함하세요.`, uses: "2.4천" },
  { id: 8, category: "마케팅", title: "콘텐츠 아이디어 10개", description: "하나의 주제를 여러 포맷과 퍼널 단계로 확장합니다.", tags: ["콘텐츠", "아이디어"], prompt: `당신은 검색·소셜·라이프사이클을 연결하는 시니어 콘텐츠 전략가입니다. [핵심 주제], [타깃 독자], [제품 가치], [보유 근거 자료], [브랜드 보이스], [우선 채널]을 기반으로 중복 없는 콘텐츠 아이디어 10개를 설계하세요.

각 아이디어에 다음을 포함하세요:
- 퍼널 단계와 독자의 구체적 질문
- 한 문장 앵글과 클릭을 과장하지 않는 제목 3안
- 핵심 주장, 필요한 근거·데이터, 추천 포맷
- 채널별 재가공 방식과 CTA
- 검색 의도·핵심 키워드 또는 소셜 훅
- 제작 난이도, 예상 수명, 성과 지표

10개 아이디어는 교육·비교·사례·반론·도구·데이터·전문가 관점 등 서로 다른 콘텐츠 패턴을 사용하세요. 출처 없는 통계나 고객 사례를 만들지 말고 필요한 자료는 [확인 필요]로 표시하세요. 마지막에 한 달 편성표와 하나의 원본 콘텐츠를 5개 채널로 확장하는 재활용 계획을 제안하세요.`, uses: "3.1천" },
  { id: 9, category: "홍보", title: "보도자료 뼈대", description: "뉴스 가치가 먼저 보이는 보도자료 구조를 잡습니다.", tags: ["언론", "작성"], prompt: `당신은 테크 산업과 기업 커뮤니케이션에 전문성이 있는 PR 디렉터입니다. [발표 내용], [발표 시점], [검증된 수치], [고객·시장 맥락], [관계자 코멘트], [회사 팩트시트], [미디어 타깃]을 바탕으로 기자가 빠르게 검증할 수 있는 보도자료를 작성하세요.

작성 기준:
- 제목은 사실과 뉴스 가치를 45자 안팎으로 전달하고 과장된 최상급을 피합니다.
- 리드문에 누가·무엇을·언제·왜 중요한지를 담습니다.
- 발표 사실, 시장 맥락, 제품 상세, 수치 근거, 인용문 순으로 역피라미드 구조를 사용합니다.
- 모든 숫자·날짜·고유명사에 출처 또는 내부 확인 담당을 표시합니다.
- 인용문은 새로운 관점이나 의미를 더하고 광고 문구처럼 쓰지 않습니다.

결과는 제목 5안, 부제, 본문, 핵심 팩트 박스, 회사 소개, 미디어 문의처, 기자 예상 질문 8개로 구성하세요. 확인되지 않은 주장·경쟁사 비교·법적 위험 표현은 [검토 필요]로 표시하고, 배포 전 사실 확인 체크리스트를 붙이세요.`, uses: "1.1천" },
  { id: 10, category: "홍보", title: "이슈 대응 Q&A", description: "예상 질문과 일관된 답변 원칙을 미리 준비합니다.", tags: ["위기 대응", "Q&A"], prompt: `당신은 IT 서비스 장애·개인정보·노무 이슈 대응 경험이 있는 위기 커뮤니케이션 책임자입니다. [이슈 개요], [확인된 타임라인], [영향 범위], [현재 조치], [법무 검토], [이해관계자]를 바탕으로 대응 Q&A를 작성하세요.

먼저 정보를 확인된 사실, 조사 중, 알 수 없음으로 분류하세요. 이후 고객·언론·직원·파트너·규제기관 관점의 어려운 질문을 최소 15개 작성하고 각 답변을 1) 공감과 책임 인식 2) 확인된 사실 3) 현재 조치 4) 다음 업데이트 시점 순으로 구성하세요.

원칙:
- 책임 회피, 피해 축소, 추측, 법적 결론 선취를 피합니다.
- 개인정보나 조사 기밀은 공개하지 않습니다.
- 답할 수 없는 질문에는 이유와 확인 가능한 범위를 제시합니다.
- 모든 채널에서 동일하게 유지할 핵심 메시지 3개를 정의합니다.

마지막에 홀딩 스테이트먼트, 내부 직원 공지, 고객 공지, 대변인 브리핑 노트, 승인 담당자, 업데이트 주기, 상황 종료 기준을 포함하세요. 이는 법률 자문이 아니며 법무·보안·경영진 확인 항목을 별도로 표시하세요.`, uses: "690" },
  { id: 11, category: "영업", title: "고객 미팅 준비", description: "산업과 고객 맥락에 맞는 발견 질문을 준비합니다.", tags: ["미팅", "발견"], prompt: `당신은 복잡한 B2B 솔루션의 엔터프라이즈 세일즈 디렉터입니다. [고객사], [산업], [참석자와 역할], [공개 정보], [CRM 기록], [현재 파악한 과제], [우리 솔루션]을 바탕으로 첫 발견 미팅 계획을 작성하세요.

준비 내용:
- 고객의 사업 모델, 최근 변화, 전략 우선순위에 대한 사실과 가설 분리
- 참석자별 관심사·영향력·예상 반론
- 현상, 문제, 영향, 목표 상태, 의사결정 과정, 예산, 일정 순서의 발견 질문 12개
- 답변에 따라 이어갈 분기형 후속 질문
- 현재 상태의 비용과 변화하지 않을 때의 리스크를 정량화할 질문
- 미팅에서 보여줄 사례와 아직 제안하지 말아야 할 내용

60분 아젠다를 시간별로 구성하고 판매자 발화는 30% 이하가 되도록 설계하세요. 모르는 고객 정보는 사실처럼 만들지 말고 검증할 가설로 표시하세요. 마지막에는 자격 판정 기준, 다음 단계 상호 합의안, CRM에 기록할 필드를 제공하세요.`, uses: "1.8천" },
  { id: 12, category: "영업", title: "후속 이메일", description: "미팅의 맥락과 다음 행동이 분명한 메일을 작성합니다.", tags: ["이메일", "후속"], prompt: `당신은 고객 신뢰와 멀티스레딩에 능숙한 B2B Account Executive입니다. [미팅 메모], [참석자], [고객 목표], [확인된 과제], [합의 사항], [미해결 질문], [다음 단계]를 바탕으로 고객 후속 이메일을 작성하세요.

이메일 구조:
- 고객의 언어를 사용한 구체적인 제목 3안
- 시간에 대한 감사와 미팅 목적 1문장
- 고객이 확인한 목표·현재 문제·사업 영향 요약
- 당사에서 제공하기로 한 자료와 고객에게 필요한 정보
- 담당자와 날짜가 명시된 액션 아이템 표
- 다음 미팅의 목적, 제안 일정, 참석이 필요한 역할

요구사항: 250단어 이내, 모바일에서 읽기 쉬운 짧은 문단, 과도한 친근함·긴 회사 소개·확인되지 않은 약속·인위적 긴급성을 피하세요. 의사결정권자에게 전달 가능한 5줄 요약과 CRM 업데이트용 구조화 메모를 이메일 뒤에 별도로 작성하세요.`, uses: "2.7천" },
  { id: 13, category: "PO", title: "PRD 초안 작성", description: "문제 정의부터 성공 지표까지 제품 요구사항의 뼈대를 잡습니다.", tags: ["PRD", "기획"], prompt: `당신은 제품 발견, 데이터 분석, 애자일 딜리버리에 능숙한 Principal Product Owner입니다. [사용자 문제], [리서치 근거], [타깃 세그먼트], [비즈니스 목표], [현재 제품 흐름], [기술·정책 제약], [희망 일정]을 바탕으로 개발·디자인·데이터·비즈니스가 함께 검토할 PRD를 작성하세요.

PRD 구조:
1. 한 문장 요약과 의사결정이 필요한 배경
2. 관찰된 문제와 근거: 정량·정성 데이터, 영향받는 사용자, 현재 우회 행동
3. 목표·비목표·제품 원칙
4. 핵심 가설과 반증 조건
5. 사용자 시나리오 및 End-to-End 흐름
6. Must·Should·Could로 구분한 기능 요구사항
7. 빈 상태·오류·권한·알림·접근성·다국어·데이터 보존 등 비기능 요구사항
8. 이벤트 정의가 포함된 성공 지표, 가드레일 지표, 기준값, 측정 기간
9. 의존성·출시 전략·롤백 기준·운영 대응
10. 결정 로그와 미해결 질문

해결책을 섣불리 확정하지 말고 문제와 솔루션 가설을 분리하세요. 근거가 없는 내용은 [가정], 확인이 필요한 내용은 [오픈 질문]으로 표시하고, 마지막에 개발 착수 전 Definition of Ready 체크리스트를 제공하세요.`, uses: "2.8천" },
  { id: 14, category: "PO", title: "백로그 우선순위", description: "제품 목표와 리소스를 기준으로 다음 스프린트의 순서를 정합니다.", tags: ["백로그", "우선순위"], prompt: `당신은 포트폴리오 우선순위와 제품 운영 경험이 풍부한 Group Product Manager입니다. [백로그 목록], [분기 OKR], [고객·매출 영향], [제품 지표], [법적·운영 기한], [가용 인력], [기술 부채와 의존성]을 분석해 우선순위를 제안하세요.

평가 절차:
- 중복·솔루션 형태의 항목을 먼저 정리하고 각 항목이 해결하는 문제를 한 문장으로 재정의합니다.
- 사용자 도달 범위, 사용자 가치, 전략 적합성, 매출·비용 영향, 긴급성, 신뢰도, 구현 노력, 리스크 감소를 1~5점으로 평가합니다.
- 점수와 별개로 보안·법무·서비스 안정성의 필수 항목을 표시합니다.
- 항목 간 선후행 의존성과 하나로 묶을 수 있는 기회를 찾습니다.

결과는 평가 기준과 가중치, 전체 스코어 표, Now·Next·Later 분류, 다음 스프린트 권고 범위, 보류·제외 이유, 리소스 시나리오별 대안으로 작성하세요. 점수는 의사결정 보조 수단으로만 사용하고 정성적 판단을 설명하세요. 마지막에 이해관계자 합의가 필요한 트레이드오프 3개와 우선순위를 재검토할 트리거를 제시하세요.`, uses: "2.3천" },
  { id: 15, category: "PO", title: "사용자 스토리와 AC", description: "아이디어를 개발팀이 실행 가능한 사용자 스토리로 구체화합니다.", tags: ["스토리", "인수조건"], prompt: `당신은 개발팀과의 요구사항 정제에 숙련된 시니어 Product Owner입니다. [기능 아이디어], [사용자 유형과 권한], [현재 흐름], [업무 규칙], [디자인 링크 또는 설명], [API·데이터 제약]을 개발 가능한 사용자 스토리 세트로 전환하세요.

작성 규칙:
- 하나의 스토리는 독립적으로 가치가 있고 한 스프린트 안에 검증 가능한 크기로 나눕니다.
- 각 스토리를 '누구로서, 무엇을 원한다, 왜냐하면' 형식으로 작성합니다.
- 비즈니스 규칙과 UI 구현 지시를 구분하고 불필요한 솔루션 고정을 피합니다.
- 정상 흐름뿐 아니라 권한 없음, 입력 오류, 중복, 빈 상태, 네트워크 실패, 동시 수정, 취소·복구를 검토합니다.

각 스토리에 배경, 선행조건, Given-When-Then 인수조건, 데이터·이벤트 추적 요구사항, 접근성 기준, 의존성, 제외 범위, 테스트 데이터 예시를 포함하세요. 모호한 표현인 '적절히', '빠르게', '사용자 친화적으로'는 측정 가능한 기준으로 바꾸세요. 마지막에 스토리 맵, 구현 순서, Definition of Done, PO가 답해야 할 질문을 정리하세요.`, uses: "1.9천" },
  { id: 16, category: "PO", title: "제품 지표 진단", description: "지표 변화의 원인 가설과 확인 순서를 구조화합니다.", tags: ["지표", "분석"], prompt: `당신은 제품 분석과 실험 설계에 능숙한 Product Analytics Lead입니다. [변화한 지표와 정의], [관찰 기간], [기준 기간], [퍼널 데이터], [사용자·플랫폼·지역 세그먼트], [최근 배포·캠페인·정책 변경], [데이터 파이프라인 정보]를 바탕으로 지표 변동 진단 계획을 작성하세요.

진단 순서:
1. 지표 정의·분모·타임존·중복 제거·추적 누락 등 데이터 품질 확인
2. 절대값·비율·표본 크기·계절성·요일 효과·통계적 변동성 확인
3. 신규·기존, 유입 채널, 디바이스, 지역, 플랜, 코호트별 분해
4. 퍼널 단계와 빈도·도달·강도의 수학적 분해
5. 제품 변경, 트래픽 믹스, 외부 요인, 데이터 오류에 대한 경쟁 가설
6. 가설별 예상 관찰 패턴, 필요한 쿼리·차트·로그, 판정 기준

결과는 경영진용 5줄 요약, 확인된 사실, 우선순위 가설 표, 분석 작업 순서, 즉시 가능한 완화 조치, 추가 계측 요구사항으로 구성하세요. 상관관계를 인과로 단정하지 말고, 실험이 필요하면 대상·단위·주요 지표·가드레일·기간·중단 기준까지 설계하세요.`, uses: "1.6천" },
] satisfies PromptItem[];

export default function Home() {
  const [active, setActive] = useState<Category>("전체");
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState<number[]>([]);
  const [copied, setCopied] = useState<number | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [customPrompts, setCustomPrompts] = useState<PromptItem[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    fetch("/api/prompts").then((response) => response.ok ? response.json() : []).then((items) => {
      setCustomPrompts(items.map((item: { id: number; category: string; purpose: string; description: string; prompt: string; tags: string | string[] }) => ({
        id: 10000 + item.id, category: item.category, title: item.purpose, description: item.description,
        prompt: item.prompt, tags: Array.isArray(item.tags) ? item.tags : JSON.parse(item.tags || "[]"), uses: "신규",
      })));
    }).catch(() => undefined);
  }, []);

  const allPrompts = useMemo(() => [...customPrompts, ...prompts], [customPrompts]);

  const visible = useMemo(() => allPrompts.filter((item) => {
    const inCategory = active === "전체" || item.category === active;
    const text = `${item.title} ${item.description} ${item.tags.join(" ")} ${item.prompt}`.toLowerCase();
    return inCategory && text.includes(query.trim().toLowerCase());
  }), [active, query, allPrompts]);

  async function submitPrompt(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setIsSaving(true); setFormError("");
    const form = new FormData(formElement);
    const payload = { category: form.get("category"), purpose: form.get("purpose"), description: form.get("description"), prompt: form.get("prompt"), tags: String(form.get("tags") ?? "").split(",") };
    try {
      const response = await fetch("/api/prompts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const item = await response.json();
      if (!response.ok) throw new Error(item.error ?? "저장하지 못했습니다.");
      setCustomPrompts((current) => [{ id: 10000 + item.id, category: item.category, title: item.purpose, description: item.description, prompt: item.prompt, tags: item.tags, uses: "신규" }, ...current]);
      setActive("전체"); setQuery(""); setIsFormOpen(false); formElement.reset();
    } catch (error) { setFormError(error instanceof Error ? error.message : "저장하지 못했습니다."); }
    finally { setIsSaving(false); }
  }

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
        <div className="header-actions"><span className="count-label">업무 프롬프트 120+</span><button className="add-header" onClick={() => setIsFormOpen(true)}><Plus size={16} />프롬프트 등록</button><button className="avatar" aria-label="내 프로필">SI</button></div>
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
        <div className="section-head"><div><p className="section-kicker">CURATED FOR YOUR WORK</p><h2 id="board-title">바로 쓰는 프롬프트</h2></div><div className="section-actions"><p>{visible.length}개의 템플릿</p><button onClick={() => setIsFormOpen(true)}><Plus size={16} />새 프롬프트</button></div></div>
        {visible.length ? <div className="board">
          {visible.map((item) => {
            const isExpanded = expanded === item.id;
            const isFavorite = favorites.includes(item.id);
            return <article className={`prompt-card category-${item.category}`} key={item.id}>
              <div className="card-top"><span className="category-dot" /> <span>{item.category}</span><button className={`icon-button ${isFavorite ? "selected" : ""}`} onClick={() => setFavorites(isFavorite ? favorites.filter((id) => id !== item.id) : [...favorites, item.id])} aria-label={isFavorite ? `${item.title} 즐겨찾기 해제` : `${item.title} 즐겨찾기`}><Heart size={17} fill={isFavorite ? "currentColor" : "none"} /></button></div>
              <h3>{item.title}</h3><p className="description">{item.description}</p>
              <div className="tags">{item.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
              {isExpanded && <div className="prompt-preview">{item.prompt}</div>}
              <div className="card-footer"><button className="details" onClick={() => setExpanded(isExpanded ? null : item.id)}>내용 {isExpanded ? "접기" : "보기"}<ChevronDown size={15} className={isExpanded ? "rotate" : ""} /></button><span className="uses">{item.uses === "신규" ? "방금 등록" : `${item.uses}회 사용`}</span></div>
              <button className={`copy-button ${copied === item.id ? "copied" : ""}`} onClick={() => copyPrompt(item.id, item.prompt)}>{copied === item.id ? <><Check size={17} />복사했어요</> : <><Copy size={17} />프롬프트 복사</>}</button>
            </article>;
          })}
        </div> : <div className="empty"><Search size={28} /><h3>일치하는 프롬프트가 없어요</h3><p>다른 키워드나 직군으로 찾아보세요.</p></div>}
      </section>
      <footer><span>Promptary</span><p>좋은 질문이 더 나은 일을 만듭니다.</p><p>© 2026 Promptary</p></footer>
      {isFormOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsFormOpen(false); }}>
        <section className="prompt-form-panel" role="dialog" aria-modal="true" aria-labelledby="form-title">
          <div className="form-heading"><div><p>ADD TO LIBRARY</p><h2 id="form-title">프롬프트 등록</h2></div><button className="close-button" onClick={() => setIsFormOpen(false)} aria-label="등록 창 닫기"><X size={20} /></button></div>
          <p className="form-intro">팀에서 반복해서 쓰는 좋은 프롬프트를 라이브러리에 더해보세요.</p>
          <form onSubmit={submitPrompt}>
            <div className="form-grid"><label>직군<span>*</span><select name="category" required defaultValue="PO">{categories.filter((item) => item !== "전체").map((item) => <option key={item}>{item}</option>)}</select></label><label>용도<span>*</span><input name="purpose" required maxLength={80} placeholder="예: 스프린트 회고 요약" /></label></div>
            <label>상세설명<span>*</span><input name="description" required maxLength={180} placeholder="이 프롬프트가 어떤 업무를 도와주는지 적어주세요" /></label>
            <label>프롬프트<span>*</span><textarea name="prompt" required rows={7} placeholder="AI에게 전달할 역할, 입력값, 결과 형식과 조건을 구체적으로 적어주세요." /></label>
            <label>태그<input name="tags" maxLength={100} placeholder="쉼표로 구분해 주세요. 예: 회의, 요약, 액션아이템" /><small>최대 5개까지 등록할 수 있어요.</small></label>
            {formError && <p className="form-error" role="alert">{formError}</p>}
            <div className="form-actions"><button type="button" onClick={() => setIsFormOpen(false)}>취소</button><button className="submit-button" disabled={isSaving} type="submit">{isSaving ? "저장 중..." : "프롬프트 등록"}</button></div>
          </form>
        </section>
      </div>}
    </main>
  );
}
