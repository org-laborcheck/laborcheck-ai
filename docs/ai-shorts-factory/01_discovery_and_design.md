# K-Story Lab · AI 숏츠 팩토리 — 1단계 점검 및 설계 (읽기 전용 조사 결과)

작성일: 2026-12-16 · 브랜치: `claude/gracious-meitner-r4vb38` · 코드/DB/배포/유료 API 변경 없음

---
## 문서 1. 현재 시스템 구조와 파일 근거

| 영역 | 확인 내용 | 근거 파일 |
|---|---|---|
| 서비스 성격 | 노무체크 AI (한국 노동법 자가진단·계산기·리포트) | `package.json`, `frontend/src/App.jsx` |
| 프론트엔드 | React 19 + Vite 8 + react-router 7, Supabase JS | `frontend/package.json` |
| 백엔드 | Express(`server.js`, 1,677줄). Vercel 서버리스는 `api/index.js`가 `server.js`를 감쌈 | `api/index.js`, `vercel.json` |
| 호스팅 | Vercel(주) + Render 정적 배포 설정 병존. 도메인 `노무체크ai.com` | `vercel.json`, `render.yaml` |
| AI 연동 | Gemini(`@google/generative-ai`, `GEMINI_API_KEY`), 블로그 자동화는 `gemini-2.5-flash`. `src/ai/*.ts`는 Ollama/Gemini 전환 구조 | `server.js:6,67`, `scripts/auto_scheduled_publisher.py`, `.env.local.example` |
| 자동화 | GitHub Actions 매일 07:00 KST 워드프레스 블로그 자동 발행(XML-RPC) | `.github/workflows/labor_blog_daily.yml` |
| 외부 연동 | Solapi 카카오 알림, 텔레그램/디스코드 알림 | `server.js:430`, 워크플로 env |
| 관리자 화면 | 라우트 `/admin/inquiries` 하나뿐 | `App.jsx:124` |
| 관리자 판별 | **이메일 하드코딩 비교**(`user.email === ADMIN_EMAIL`)를 프론트에서만 수행 | `AdminInquiries.jsx:6,22`, `Navbar.jsx:6` |
| Supabase DB(저장소 기준) | `tenants, companies, users(role enum), employees(AES 암호화), labor_calculation_logs, agent_sessions, industrial_accidents, inquiries` + RLS | `supabase/schema.sql` |
| Supabase 실제 프로젝트 | `LaborCheck AI`(vounmexnalrithlbkmxn, 서울, 2026-07 생성), `aigoid-insight`(ojjmkswdwazjctcubqnb) 2개 | MCP 조회 |

### 확인하지 못한 항목 (정직하게 표기)
1. **실제 DB 테이블·RLS** — LaborCheck AI 프로젝트가 휴면 상태라 조회 시간 초과(2회). 저장소의 `schema.sql`만 확인했고 실DB와 일치하는지는 미확인.
2. **AWS Lightsail** — AWS 커넥터 로그인 만료로 조회 불가. 서버 사용 현황 미확인. 참고로 저장소에는 Lightsail 사용 흔적이 없고 배포는 Vercel/Render 기준.
3. **파일 저장소(Storage 버킷)** — 미확인.

### 발견한 위험 (신규 개발 전에 알아야 할 것)
- **R1 관리자 권한이 취약**: 이메일 비교가 프론트에서만 이뤄지므로, `inquiries` 테이블의 RLS가 없거나 느슨하면 누구나 데이터 접근 가능. `schema.sql`에서 `inquiries`는 RLS를 켜지 않음(ENABLE 목록에 없음). 서버 API(`/api/companies` 등)도 인증 방식을 별도 확인해야 함.
- **R2 스키마 불일치**: `server.js`는 `pay_stubs`, `attendance`를 쓰지만 `schema.sql`에 정의가 없음 → 실DB가 저장소보다 앞서 있음. 실DB 확인 전에는 어떤 마이그레이션도 안전하지 않음.
- **R3 `schema.sql`에 `CREATE TYPE`이 `IF NOT EXISTS` 없이 있음** → 재실행 불가. 이 파일을 그대로 적용하지 말 것.
- **R4 관리자 이메일이 소스에 노출**(공개 저장소라면 노출 범위 확인 필요).
- **R5 단일 `server.js` 1,677줄 모놀리스**: 신규 기능을 여기에 얹으면 기존 서비스 장애와 연동됨 → 별도 라우터 모듈로 분리해야 함.

### 변경 금지 영역
`server.js`의 기존 `/api/*`, `supabase/schema.sql` 및 기존 8개 테이블, `vercel.json`/`render.yaml`, 워드프레스 자동발행 워크플로와 `scripts/`, `public`·`frontend/public`의 검증 파일(구글·네이버)과 `ads.txt`, `sitemap.xml`.

---
## 문서 2. AI 숏츠 팩토리 추가 설계도

**원칙**: 기존 앱은 건드리지 않고 "추가만" 한다. 가장 큰 결정은 DB 위치.

**권장: 기존 `LaborCheck AI` DB에 넣지 말고, 새 Supabase 프로젝트(또는 `aigoid-insight` 재사용 여부 확인 후)를 쓴다.** 이유: 노무 서비스 DB에는 주민번호·계좌 암호문 등 민감정보가 있어 숏츠 사업과 같은 DB/서비스 롤 키를 공유할 이유가 없다. 불가하면 차선으로 같은 DB에 `shorts_` 접두 테이블 + 전용 스키마(`shorts`)를 쓴다.

```
frontend/src/pages/admin/shorts/*   ← 신규 (라우트 /admin/shorts/*)
server/shorts/ (Express Router)     ← 신규 모듈, server.js에는 app.use 한 줄만 추가
worker (GitHub Actions 또는 로컬 CLI) ← 무거운 영상/음성 작업은 서버리스 밖에서 실행
```
- 서버리스(Vercel)는 실행시간 제한이 있어 영상 생성·합성은 부적합 → 작업 큐 테이블 + 외부 워커.
- 관리자 인증은 **서버에서 검증**: Supabase JWT 확인 후 `admin_users` 테이블(또는 `app_metadata.role`)로 판정. 이메일 하드코딩 금지.
- **승인 게이트**: `status`가 `human_approved`가 아니면 게시 불가. 유료 API는 `budget_settings.paid_api_enabled=false`가 기본, 한도 초과 시 작업 중단(자동 결제 없음).

관리자 메뉴 10개는 사업계획서 그대로, 구현 순서: 대시보드 → 스토리/대본 → 현지화 → 저작권 검사 → 작업 상태 → 비용 관리 → 성과 분석.

---
## 문서 3. 신규 테이블 및 API 설계안 (제안, 미적용)

모든 테이블 `shorts_` 접두, RLS 켬, 정책은 관리자만(서버 검증 + `is_shorts_admin()` 함수).

| 테이블 | 핵심 컬럼 |
|---|---|
| `shorts_projects` | id, title, genre, status, created_at |
| `shorts_episodes` | project_id, no, logline, status(draft→copyright_ok→localized→produced→approved→published) |
| `shorts_characters` | project_id, name, look_prompt, voice_notes |
| `shorts_scripts` | episode_id, lang(ko/ja/zh/en), body, scenes jsonb, review_status |
| `shorts_copyright_checks` | episode_id, risk_level, findings jsonb, human_decision, decided_by |
| `shorts_assets` | episode_id, lang, kind(image/video/voice/subtitle/final), storage_path, license_note |
| `shorts_jobs` | episode_id, agent_role(1~9), input, output, status, retries, cost_estimate |
| `shorts_publications` | episode_id, lang, platform, url, approved_by, published_at |
| `shorts_metrics` | publication_id, date, views, avg_watch, completion_rate, country |
| `shorts_usage_ledger` | provider, units, cost, free_tier_flag, month |
| `shorts_products` | kind(pdf/audio/sub), lang, price, file_path, sales_count |
| `shorts_budget_settings` | monthly_cap, paid_api_enabled(default false) |

API(`/api/shorts/*`, 전부 관리자 인증): `projects`, `episodes`, `scripts/:id/localize`, `copyright/:episodeId/check`, `jobs`(조회·재시도), `publications/:id/approve`, `metrics`, `usage`. 생성 호출은 모두 `usage_ledger` 기록 후 한도 확인.

---
## 문서 4. 기존 서비스 무영향 개발 계획

1. **선결(코드 변경 없음)**: ① LaborCheck AI 프로젝트 재활성화 후 실DB 테이블·RLS·advisors 읽기 조회, ② AWS 재로그인 후 Lightsail 현황 조회, ③ 새 프로젝트 vs 같은 DB 결정.
2. 별도 브랜치 `feature/shorts-factory`에서만 개발. `main` 직접 반영 금지.
3. DB는 새 프로젝트 또는 Supabase 브랜치에서 `apply_migration` 시험 → 대표자 승인 후에만 운영 적용.
4. 신규 코드는 신규 파일만. 기존 파일 수정은 `App.jsx` 라우트 1건, `server.js` 라우터 마운트 1건으로 제한.
5. 프리뷰 배포로만 검증, 운영 배포는 승인 후.
6. 롤백: 라우트·마운트 2줄 제거로 완전 원복되도록 유지.

### 90일 일정과의 연결 / 먼저 해야 할 일
- 1~3일차 산출물은 이 문서. 미확인 3건 해소 후 확정판으로 갱신.
- 병행 권고: R1(관리자 인증 취약점)은 숏츠와 무관하게 **기존 서비스의 보안 문제**이므로 별도 승인 후 우선 수정 권장.
