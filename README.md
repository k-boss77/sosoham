# 소소햄의 살림·가전 한 칸 — 링크 모음

소소햄(승규 님 [개인])의 링크를 한 곳에 모은 인포크링크 스타일 모바일 최적화 정적 페이지입니다.

- 라이브 (Vercel): https://sosoham.vercel.app/
- GitHub: https://github.com/k-boss77/sosoham

## 파일 구성

| 경로 | 설명 |
| --- | --- |
| `index.html` | 프로필 헤더, 상단 고정 대가성 안내 띠, 퀵 버튼 3개, 검색창, 하단 버튼, SEO·OG 메타 |
| `styles.css` | 모바일 퍼스트 스타일 (좁은 화면 320~, 데스크톱 640px+ 에서는 가운데 520px 카드) |
| `app.js` | `data/links.json`을 읽어 카드 렌더, 번호·상품명 실시간 검색·하이라이트, `?q=` 주소 반영 |
| `data/links.json` | **링크 카드 데이터** — 항목을 추가·수정할 때 이 파일만 고치면 됩니다 |
| `assets/` | 프로필 이미지 `profile-sosoham.webp`(320×320, 빨간 모자 소소햄), 원형 썸네일 20종(webp 240×240), OG 커버(1200×630), 앱 아이콘(180·64) |
| `vercel.json` | 정적 파일 Cache-Control (index·data·app.js·styles.css 재검증) |
| `robots.txt` · `sitemap.xml` | 검색엔진 기본 |
| `version.json` | 화면 버전 |

## 링크 추가·수정 방법 (`data/links.json`)

```json
{
  "number": "03",
  "title": "제목",
  "desc": "한 줄 설명 · 가격 등",
  "url": "https://...",
  "thumb": "assets/thumb-xxx.webp",
  "thumbAlt": "썸네일 대체 텍스트",
  "rel": "plain",
  "keywords": ["검색어", "보조키워드"]
}
```

- `number`: 카드 앞 번호(문자열, 두 자리 `00`·`01`·`02`…). 번호만 입력한 검색(예: `02`, `2`)은 이 번호로 찾습니다.
- `section`: (선택) 넣으면 그 카드 앞에 구역 라벨(`지난 추천 모음`)이 붙습니다. 라벨은 아래 카드가 검색으로 하나도 안 보일 때는 자동으로 숨겨집니다.
- `rel`: `sponsored` 면 `rel="sponsored nofollow noopener noreferrer"`(제휴 링크), 아니면 `noopener noreferrer`.
- `thumb`: 정사각 원형 썸네일. 권장 240×240 WebP. 없으면 원형 배경색만 보입니다.
- `keywords`: 제목·설명에 없는 검색어 보조.
- 목록 순서는 배열 순서 그대로입니다. 상단 고정 3건은 `02 → 01 → 00`(번호·위치 변경 금지, 스레드 발행분 번호 연결), 그 아래 `03`~`18` 16건은 `03` 앞의 `지난 추천 모음` 라벨 아래 블로그 4 → G마켓 6 → 쿠팡 6 순서입니다.
- 퀵 버튼·하단 버튼·대가성 문구는 `index.html`에 고정되어 있습니다.

## 대가성 안내 문구 (상단 고정 띠)

> 본 페이지의 일부 링크는 쿠팡 파트너스·G마켓 큐레이터·네이버 쇼핑커넥트 등 제휴 활동의 일환으로 일정액의 수수료를 제공받습니다.

## 배포

Vercel 프로젝트 `sosoham`이 GitHub `k-boss77/sosoham` `main`에 연결되어 있어 **푸시하면 자동 재배포**됩니다.
도메인은 `https://sosoham.vercel.app/` 입니다.
