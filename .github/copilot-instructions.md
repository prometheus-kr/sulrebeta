<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# SULREBETA - BER-TLV 분석기 프로젝트

이 프로젝트는 BER-TLV (Basic Encoding Rules - Tag Length Value) 데이터를 분석하는 웹 애플리케이션입니다.

## 프로젝트 구조

- `index.html` - 메인 HTML 파일 (사용자 인터페이스)
- `styles.css` - CSS 스타일시트 (붉은 계열 색상 제외)
- `tlv-parser.js` - BER-TLV 파싱 로직 (X.680 표준 준수)
- `oid-database.js` - OID 데이터베이스 및 분석 기능
- `examples.js` - 테스트 예제 데이터
- `app.js` - 메인 애플리케이션 로직

## 주요 기능

1. **다양한 입력 형식 지원**

   - Hex String (16진수 문자열)
   - Base64 인코딩
   - Binary File (바이너리 파일)

2. **BER-TLV 분석**

   - X.680 표준에 따른 태그 분석
   - Universal Class 태그의 정확한 의미 해석
   - Constructed/Primitive 구분
   - 중첩된 구조 분석

3. **OID 처리**

   - Object Identifier 디코딩
   - https://oid-base.com 연동
   - 로컬 OID 데이터베이스

4. **사용자 인터페이스**
   - 트리 구조 표시
   - 접기/펼치기 기능
   - 테스트 예제 제공

## 기술 스택

- 순수 HTML, CSS, JavaScript
- 서버 없이 브라우저에서 실행
- ES6+ 문법 사용

## 개발 지침

- 코드는 한글 주석으로 작성
- X.680 및 X.690 표준 준수
- 에러 처리 및 사용자 피드백 중시
- 반응형 디자인 적용
