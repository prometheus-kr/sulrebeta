// OID 데이터베이스 - 일반적인 OID들의 의미를 저장
class OIDDatabase {
    constructor() {
        this.oids = {
            // 암호화 알고리즘
            '1.2.840.113549.1.1.1': 'RSA Encryption',
            '1.2.840.113549.1.1.4': 'MD5 with RSA Encryption',
            '1.2.840.113549.1.1.5': 'SHA-1 with RSA Encryption',
            '1.2.840.113549.1.1.11': 'SHA-256 with RSA Encryption',
            '1.2.840.113549.1.1.12': 'SHA-384 with RSA Encryption',
            '1.2.840.113549.1.1.13': 'SHA-512 with RSA Encryption',
            
            // 해시 알고리즘
            '1.3.14.3.2.26': 'SHA-1',
            '2.16.840.1.101.3.4.2.1': 'SHA-256',
            '2.16.840.1.101.3.4.2.2': 'SHA-384',
            '2.16.840.1.101.3.4.2.3': 'SHA-512',
            
            // ECC 관련
            '1.2.840.10045.2.1': 'Elliptic Curve Public Key',
            '1.2.840.10045.4.3.2': 'ECDSA with SHA-256',
            '1.2.840.10045.4.3.3': 'ECDSA with SHA-384',
            '1.2.840.10045.4.3.4': 'ECDSA with SHA-512',
            
            // 인증서 확장
            '2.5.29.14': 'Subject Key Identifier',
            '2.5.29.15': 'Key Usage',
            '2.5.29.17': 'Subject Alternative Name',
            '2.5.29.19': 'Basic Constraints',
            '2.5.29.31': 'CRL Distribution Points',
            '2.5.29.32': 'Certificate Policies',
            '2.5.29.35': 'Authority Key Identifier',
            '2.5.29.37': 'Extended Key Usage',
            
            // 확장 키 사용
            '1.3.6.1.5.5.7.3.1': 'Server Authentication',
            '1.3.6.1.5.5.7.3.2': 'Client Authentication',
            '1.3.6.1.5.5.7.3.3': 'Code Signing',
            '1.3.6.1.5.5.7.3.4': 'Email Protection',
            '1.3.6.1.5.5.7.3.8': 'Time Stamping',
            
            // 국가별 OID
            '1.2.410.200004.5.1.1.1': 'KISA (Korea) - Root CA',
            '1.2.410.200004.5.1.1.5': 'KISA (Korea) - Class 1 CA',
            
            // PKCS
            '1.2.840.113549.1.7.1': 'PKCS #7 Data',
            '1.2.840.113549.1.7.2': 'PKCS #7 Signed Data',
            '1.2.840.113549.1.9.1': 'Email Address',
            '1.2.840.113549.1.9.7': 'Challenge Password',
            
            // X.500 속성
            '2.5.4.3': 'Common Name (CN)',
            '2.5.4.4': 'Surname (SN)',
            '2.5.4.5': 'Serial Number',
            '2.5.4.6': 'Country Name (C)',
            '2.5.4.7': 'Locality Name (L)',
            '2.5.4.8': 'State or Province Name (ST)',
            '2.5.4.9': 'Street Address',
            '2.5.4.10': 'Organization Name (O)',
            '2.5.4.11': 'Organizational Unit Name (OU)',
            '2.5.4.12': 'Title',
            '2.5.4.42': 'Given Name (GN)',
            '2.5.4.43': 'Initials',
            
            // 타원곡선
            '1.2.840.10045.3.1.7': 'secp256r1 (P-256)',
            '1.3.132.0.34': 'secp384r1 (P-384)',
            '1.3.132.0.35': 'secp521r1 (P-521)',
            
            // AES 암호화
            '2.16.840.1.101.3.4.1.2': 'AES-128 CBC',
            '2.16.840.1.101.3.4.1.6': 'AES-128 GCM',
            '2.16.840.1.101.3.4.1.22': 'AES-192 CBC',
            '2.16.840.1.101.3.4.1.26': 'AES-192 GCM',
            '2.16.840.1.101.3.4.1.42': 'AES-256 CBC',
            '2.16.840.1.101.3.4.1.46': 'AES-256 GCM',
            
            // 기타 일반적인 OID
            '1.3.6.1.4.1.311.60.2.1.1': 'Microsoft Jurisdiction of Incorporation Locality Name',
            '1.3.6.1.4.1.311.60.2.1.2': 'Microsoft Jurisdiction of Incorporation State Name',
            '1.3.6.1.4.1.311.60.2.1.3': 'Microsoft Jurisdiction of Incorporation Country Name',
            
            // LDAP
            '0.9.2342.19200300.100.1.25': 'Domain Component (DC)',
            
            // Netscape
            '2.16.840.1.113730.1.1': 'Netscape Certificate Type',
            '2.16.840.1.113730.1.13': 'Netscape Certificate Comment'
        };
    }

    // OID 의미 조회
    getDescription(oid) {
        return this.oids[oid] || null;
    }

    // OID URL 생성
    getOIDUrl(oid) {
        return `https://oid-base.com/get/${encodeURIComponent(oid)}`;
    }

    // OID 분석 결과 생성
    analyzeOID(oid) {
        const description = this.getDescription(oid);
        const url = this.getOIDUrl(oid);
        
        return {
            oid: oid,
            description: description,
            url: url,
            hasLocalDescription: description !== null
        };
    }

    // 부모 OID 찾기
    getParentOID(oid) {
        const parts = oid.split('.');
        if (parts.length <= 1) {
            return null;
        }
        return parts.slice(0, -1).join('.');
    }

    // 하위 OID 체크 (완전 일치는 아니지만 유사한 패턴)
    findSimilarOIDs(oid) {
        const similar = [];
        const oidPrefix = oid + '.';
        
        for (const knownOid in this.oids) {
            if (knownOid.startsWith(oidPrefix) || oid.startsWith(knownOid + '.')) {
                similar.push({
                    oid: knownOid,
                    description: this.oids[knownOid]
                });
            }
        }
        
        return similar;
    }

    // 표준 OID 아크(arc) 정보
    getStandardArcs() {
        return {
            '0': 'ITU-T',
            '1': 'ISO',
            '2': 'joint-iso-itu-t',
            '1.2': 'ISO member body',
            '1.2.840': 'United States',
            '1.2.840.113549': 'RSA Data Security',
            '1.2.840.10045': 'ANSI X9.62',
            '1.3': 'ISO identified organization',
            '2.5': 'Directory services',
            '2.16.840.1.101.3': 'NIST algorithms'
        };
    }

    // OID 아크 분석
    analyzeOIDArcs(oid) {
        const parts = oid.split('.');
        const arcs = this.getStandardArcs();
        const analysis = [];
        
        for (let i = 1; i <= parts.length; i++) {
            const prefix = parts.slice(0, i).join('.');
            if (arcs[prefix]) {
                analysis.push({
                    arc: prefix,
                    description: arcs[prefix]
                });
            }
        }
        
        return analysis;
    }
}
