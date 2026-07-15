# Promptary

IT 회사 비개발 직군을 위한 전문 실무 프롬프트 라이브러리입니다. 회계, 인사, 디자인, 마케팅, 홍보, 영업, PO 업무에 맞춘 상세 프롬프트를 검색하고 복사할 수 있습니다.

## 주요 기능

- 직군별 전문 프롬프트 탐색 및 검색
- 상세 프롬프트 펼쳐보기와 원클릭 복사
- 즐겨찾기와 직군 필터
- 직군, 용도, 상세설명, 프롬프트, 태그를 입력하는 신규 등록 폼
- Cloudflare D1 기반 등록 데이터 저장
- 데스크톱과 모바일 반응형 UI

## 로컬 실행

Node.js 22.13 이상이 필요합니다.

```bash
npm install
npm run dev
```

프로덕션 빌드는 다음 명령으로 확인합니다.

```bash
npm run build
```

## 기술 구성

- Next.js / React / TypeScript
- vinext / Cloudflare Workers
- Cloudflare D1 / Drizzle ORM
- Lucide Icons

## 데이터베이스

`.openai/hosting.json`의 `DB` 바인딩과 `drizzle/` 마이그레이션을 사용합니다. 스키마를 변경한 뒤에는 다음 명령으로 마이그레이션을 생성합니다.

```bash
npm run db:generate
```
