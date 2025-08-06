# 👑 SULREBETA - Super Ultra Legendary Royal Elegant BER-TLV Analyzer

BER-TLV (Basic Encoding Rules - Tag Length Value) 데이터를 분석하는 고급 웹 애플리케이션입니다. X.680 및 X.690 표준에 준수하여 정확한 분석을 제공합니다.

## ✨ 주요 기능

### 🎯 다양한 입력 형식 지원

- **Hex String**: 16진수 문자열 직접 입력
- **Base64**: Base64 인코딩된 데이터
- **Binary File**: 바이너리 파일 업로드 (.cer, .der, .p7b, .p12 등)

### 🔬 정밀한 BER-TLV 분석

- X.680 표준에 따른 정확한 태그 해석
- Universal Class 태그의 의미 자동 인식
- Constructed/Primitive 구분
- 중첩된 구조의 완벽한 분석
- 무한 길이(Indefinite Length) 지원

### 🆔 Object Identifier (OID) 전문 처리

- OID 자동 디코딩
- 로컬 OID 데이터베이스 (800+ 엔트리)
- [oid-base.com](https://oid-base.com) 연동
- 암호화 알고리즘, 인증서 확장, X.500 속성 등 식별

### 🌳 직관적인 트리 인터페이스

- 계층적 트리 구조 표시
- 접기/펼치기 기능
- 원시값(Hex)과 디코딩된 값 동시 표시
- 컬러 코딩으로 구분 (Constructed/Primitive)

### 📚 풍부한 테스트 예제

- 간단한 타입부터 복잡한 인증서 구조까지
- 실제 인증서에서 추출한 예제
- 한국어 문자열을 포함한 로컬 예제

## 🚀 사용 방법

### 기본 사용법

1. 브라우저에서 `index.html` 파일을 엽니다
2. 입력 형식을 선택합니다 (Hex String/Base64/Binary File)
3. 데이터를 입력하거나 파일을 업로드합니다
4. "분석하기" 버튼을 클릭합니다

### 키보드 단축키

- `Ctrl + Enter`: 분석 실행
- `Ctrl + Delete`: 입력 초기화

### 예제 활용

- 드롭다운에서 예제를 선택하면 자동으로 로드되고 분석됩니다
- 각 예제는 설명과 함께 제공됩니다

## 🛠️ 기술 세부사항

### 지원하는 ASN.1 타입

- **기본 타입**: BOOLEAN, INTEGER, BIT STRING, OCTET STRING, NULL
- **문자열**: UTF8String, PrintableString, IA5String, BMPString 등
- **시간**: UTCTime, GeneralizedTime
- **식별자**: OBJECT IDENTIFIER, RELATIVE-OID
- **구조**: SEQUENCE, SET (Constructed)
- **기타**: ENUMERATED, REAL

### 디코딩 기능

- **INTEGER**: 2의 보수 표현 지원, 16진수/10진수 표시
- **BIT STRING**: 미사용 비트 처리, 비트 문자열 표시
- **OCTET STRING**: ASCII 문자열 자동 인식
- **시간 필드**: ISO 8601 형식으로 변환
- **OID**: 점 표기법으로 표시, 의미 해석

### 오류 처리

- 잘못된 길이 필드 감지
- 데이터 부족 상황 처리
- 유효하지 않은 인코딩 감지
- 사용자 친화적 오류 메시지

## 🎨 디자인 특징

- **색상**: 파란색, 녹색, 보라색 계열 (붉은 계열 제외)
- **반응형**: 모바일 및 데스크톱 지원
- **접근성**: 키보드 탐색, 스크린 리더 지원
- **성능**: 대용량 데이터 처리 최적화

## 📁 파일 구조

```
sulrebeta/
├── index.html              # 메인 UI
├── styles.css             # 스타일시트
├── tlv-parser.js          # BER-TLV 파싱 엔진
├── oid-database.js        # OID 데이터베이스
├── examples.js            # 테스트 예제
├── app.js                 # 메인 애플리케이션
└── .github/
    └── copilot-instructions.md
```

## 🔍 사용 예제

### 간단한 INTEGER

```
입력 (Hex): 02 01 2A
분석 결과:
├─ Tag: 02 (INTEGER)
├─ Length: 01 (1바이트)
└─ Value: 42 (0x2A)
```

### 복잡한 SEQUENCE

```
입력 (Hex): 30 0C 02 01 01 04 03 41 42 43 01 01 FF
분석 결과:
├─ Tag: 30 (SEQUENCE)
├─ Length: 0C (12바이트)
└─ Value: 3개 요소
    ├─ INTEGER: 1
    ├─ OCTET STRING: "ABC"
    └─ BOOLEAN: TRUE
```

## 🌐 호환성

- **브라우저**: Chrome, Firefox, Safari, Edge (ES6+ 지원)
- **플랫폼**: Windows, macOS, Linux
- **파일 형식**: DER, BER, PEM (Base64), 바이너리

## 🤝 기여 방법

1. 버그 리포트나 기능 제안을 Issue로 등록
2. 새로운 OID를 `oid-database.js`에 추가
3. 테스트 예제를 `examples.js`에 추가
4. 코드 개선 사항을 Pull Request로 제출

## 📄 라이선스

이 프로젝트는 교육 및 연구 목적으로 자유롭게 사용할 수 있습니다.

## 🙏 참고 자료

- [ITU-T X.680](https://www.itu.int/rec/T-REC-X.680/) - ASN.1 표기법
- [ITU-T X.690](https://www.itu.int/rec/T-REC-X.690/) - BER/DER/CER 인코딩 규칙
- [OID Repository](https://oid-base.com/) - Object Identifier 데이터베이스

---

**SULREBETA**로 BER-TLV 데이터를 손쉽게 분석하고 이해하세요! 🎉
