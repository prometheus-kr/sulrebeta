// 테스트 예제 데이터 - 간단하고 확실히 검증된 예제들만
class ExampleData {
    constructor() {
        this.examples = {
            simple: {
                name: '간단한 Integer',
                description: 'INTEGER 값 42',
                data: '02 01 2A',
                explanation: 'Tag: 02 (INTEGER), Length: 01, Value: 2A (42)'
            },
            
            boolean: {
                name: 'Boolean',
                description: 'BOOLEAN TRUE',
                data: '01 01 FF',
                explanation: 'Tag: 01 (BOOLEAN), Length: 01, Value: FF (TRUE)'
            },
            
            null: {
                name: 'NULL',
                description: 'NULL 값',
                data: '05 00',
                explanation: 'Tag: 05 (NULL), Length: 00'
            },
            
            octet: {
                name: 'Octet String',
                description: 'OCTET STRING "ABC"',
                data: '04 03 41 42 43',
                explanation: 'Tag: 04 (OCTET STRING), Length: 03, Value: ABC'
            },
            
            oid: {
                name: 'Object Identifier',
                description: 'SHA-256 OID',
                data: '06 09 60 86 48 01 65 03 04 02 01',
                explanation: 'OID: 2.16.840.1.101.3.4.2.1 (SHA-256)'
            }
        };
    }

    // 예제 목록 반환
    getExampleList() {
        return Object.keys(this.examples).map(key => ({
            key: key,
            name: this.examples[key].name,
            description: this.examples[key].description
        }));
    }

    // 특정 예제 데이터 반환
    getExample(key) {
        return this.examples[key] || null;
    }

    // 모든 예제 반환
    getAllExamples() {
        return this.examples;
    }

    // 간단한 추가 예제들만
    addAdvancedExamples() {
        // 간단한 SEQUENCE
        this.examples.sequence = {
            name: 'Sequence',
            description: '간단한 SEQUENCE',
            data: '30 0B 02 01 01 04 03 41 42 43 01 01 FF',
            explanation: 'SEQUENCE { INTEGER 1, OCTET STRING "ABC", BOOLEAN TRUE }'
        };

        // UTF8 String
        this.examples.utf8string = {
            name: 'UTF8 String',
            description: 'UTF8String "Hello"',
            data: '0C 05 48 65 6C 6C 6F',
            explanation: 'UTF8String: Hello'
        };

        // SET
        this.examples.set = {
            name: 'SET',
            description: '간단한 SET',
            data: '31 06 02 01 01 02 01 02',
            explanation: 'SET { INTEGER 1, INTEGER 2 }'
        };

        // BIT STRING
        this.examples.bitstring = {
            name: 'BIT STRING',
            description: 'BIT STRING 예제',
            data: '03 04 06 6E 5D C0',
            explanation: 'BIT STRING with 6 unused bits'
        };

        // 중첩된 SEQUENCE
        this.examples.nestedSequence = {
            name: '중첩 SEQUENCE',
            description: '중첩된 SEQUENCE 구조',
            data: '30 15 30 06 02 01 01 02 01 02 30 0B 0C 05 48 65 6C 6C 6F 02 02 01 00',
            explanation: 'SEQUENCE { SEQUENCE { INTEGER 1, INTEGER 2 }, SEQUENCE { UTF8String "Hello", INTEGER 256 } }'
        };

        // UTCTime
        this.examples.utctime = {
            name: 'UTCTime',
            description: 'UTCTime 예제',
            data: '17 0D 32 35 30 38 30 36 31 32 33 34 35 36 5A',
            explanation: 'UTCTime: 250806123456Z (2025년 8월 6일 12:34:56 UTC)'
        };

        // PrintableString
        this.examples.printablestring = {
            name: 'PrintableString',
            description: 'PrintableString 예제',
            data: '13 0B 48 65 6C 6C 6F 20 57 6F 72 6C 64',
            explanation: 'PrintableString: Hello World'
        };

        // 음수 INTEGER
        this.examples.negativeInt = {
            name: '음수 INTEGER',
            description: '음수 INTEGER 예제',
            data: '02 01 FF',
            explanation: 'INTEGER: -1'
        };

        // 큰 INTEGER
        this.examples.bigInt = {
            name: '큰 INTEGER',
            description: '큰 INTEGER 예제',
            data: '02 04 7F FF FF FF',
            explanation: 'INTEGER: 2147483647'
        };

        // 복합 구조 - 인증서 Subject
        this.examples.certSubject = {
            name: '인증서 Subject',
            description: 'X.509 인증서 Subject 필드',
            data: '30 31 31 0B 30 09 06 03 55 04 06 13 02 4B 52 31 0E 30 0C 06 03 55 04 08 0C 05 53 65 6F 75 6C 31 12 30 10 06 03 55 04 0A 0C 09 54 65 73 74 20 43 6F 72 70',
            explanation: 'Subject: C=KR, ST=Seoul, O=Test Corp'
        };

        // RSA 알고리즘 식별자
        this.examples.rsaAlgId = {
            name: 'RSA 알고리즘 ID',
            description: 'RSA 암호화 알고리즘 식별자',
            data: '30 0D 06 09 2A 86 48 86 F7 0D 01 01 01 05 00',
            explanation: 'AlgorithmIdentifier { algorithm: rsaEncryption (1.2.840.113549.1.1.1), parameters: NULL }'
        };

        // 인증서 확장 - Basic Constraints
        this.examples.basicConstraints = {
            name: 'Basic Constraints',
            description: 'X.509 Basic Constraints 확장',
            data: '30 0F 06 03 55 1D 13 01 01 FF 04 05 30 03 01 01 FF',
            explanation: 'Extension { extnID: basicConstraints (2.5.29.19), critical: TRUE, extnValue: { cA: TRUE } }'
        };

        // 긴 길이 형식 (Long Form)
        this.examples.longForm = {
            name: '긴 길이 형식',
            description: 'Long form length encoding',
            data: '04 81 80 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41 41',
            explanation: 'OCTET STRING with 128 bytes (long form length: 81 80)'
        };

        // SET OF 구조
        this.examples.setOf = {
            name: 'SET OF',
            description: 'SET OF INTEGER 구조',
            data: '31 0F 02 01 01 02 01 03 02 01 05 02 01 07 02 01 0B',
            explanation: 'SET OF { INTEGER 1, INTEGER 3, INTEGER 5, INTEGER 7, INTEGER 11 }'
        };

        // 실제 OID들
        this.examples.commonOids = {
            name: '일반적인 OID들',
            description: '자주 사용되는 OID 모음',
            data: '30 25 06 03 55 04 03 06 03 55 04 0A 06 03 55 04 06 06 09 2A 86 48 86 F7 0D 01 01 01 06 09 60 86 48 01 65 03 04 02 01',
            explanation: 'SEQUENCE { commonName, organizationName, countryName, rsaEncryption, sha256 }'
        };

        // ASCII 출력 테스트
        this.examples.asciiTest = {
            name: 'ASCII 출력 테스트',
            description: 'ASCII 문자가 포함된 데이터',
            data: '80 0C 2A 2E 67 6F 6F 67 6C 65 2E 63 6F 6D',
            explanation: 'Context-specific tag [0] with ASCII string "*.google.com"'
        };

        // OCTET STRING with embedded TLV
        this.examples.octetStringTlv = {
            name: 'OCTET STRING + TLV',
            description: 'OCTET STRING 내부에 TLV 구조 포함',
            data: '04 0B 30 09 02 01 01 02 01 02 02 01 03',
            explanation: 'OCTET STRING containing SEQUENCE { INTEGER 1, INTEGER 2, INTEGER 3 }'
        };

        // 복잡한 OCTET STRING with TLV (DER 인코딩된 인증서 일부)
        this.examples.complexOctetTlv = {
            name: '복잡한 OCTET STRING + TLV',
            description: '중첩된 TLV 구조를 포함한 OCTET STRING',
            data: '04 19 30 17 06 03 55 04 03 0C 10 54 65 73 74 20 43 65 72 74 69 66 69 63 61 74 65',
            explanation: 'OCTET STRING containing Subject commonName "Test Certificate"'
        };
    }

    // 모든 예제 로드
    loadAllExamples() {
        this.addAdvancedExamples();
    }
}
