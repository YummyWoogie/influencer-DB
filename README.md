# 인플루언서 관리 시스템

인플루언서 소개서 파일(PPT/PDF/엑셀)을 업로드하면 내용을 자동 분석하여 DB에 저장하는 웹 서비스입니다.

## 주요 기능

- **파일 업로드**: PDF, PPT/PPTX, Excel(XLS/XLSX) 파일을 드래그 앤 드롭으로 업로드
- **자동 파싱**: 업로드된 파일에서 인플루언서 정보를 자동으로 추출
- **데이터 검수**: DB 저장 전에 파싱된 데이터를 확인하고 수정할 수 있는 검수 페이지
- **대시보드**: 저장된 인플루언서 데이터를 검색, 필터링, 수정, 삭제할 수 있는 대시보드

## 기술 스택

- **프레임워크**: Next.js 16 (App Router)
- **UI**: Shadcn UI + Tailwind CSS v4
- **데이터베이스**: SQLite (Prisma ORM v7)
- **파일 파싱**: pdf-parse, xlsx, jszip (PPTX)
- **언어**: TypeScript

## 시작하기

```bash
# 의존성 설치
npm install

# Prisma 클라이언트 생성
npx prisma generate

# DB 마이그레이션
npx prisma migrate dev

# 개발 서버 실행
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)으로 접속합니다.

## 페이지 구조

| 경로 | 설명 |
|------|------|
| `/` | 홈 (랜딩 페이지) |
| `/upload` | 파일 업로드 |
| `/review/[id]` | 파싱 데이터 검수 및 수정 |
| `/dashboard` | 인플루언서 데이터 대시보드 |

## API 엔드포인트

| 메서드 | 경로 | 설명 |
|--------|------|------|
| POST | `/api/upload` | 파일 업로드 및 파싱 |
| GET | `/api/sessions` | 업로드 세션 목록 |
| GET/PUT/DELETE | `/api/sessions/[id]` | 세션 조회/수정/삭제 |
| POST | `/api/sessions/[id]/confirm` | 검수 완료 후 DB 저장 |
| GET | `/api/influencers` | 인플루언서 목록 (검색/필터 지원) |
| GET/PUT/DELETE | `/api/influencers/[id]` | 인플루언서 조회/수정/삭제 |
