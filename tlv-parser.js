// BER-TLV 파서 클래스
class BERTLVParser {
    constructor() {
        this.position = 0;
        this.data = null;
    }

    // 16진수 문자열을 바이트 배열로 변환
    hexStringToBytes(hexString) {
        // 공백과 콜론 제거, 대문자로 변환
        const cleanHex = hexString.replace(/[\s:]/g, '').toUpperCase();
        
        if (cleanHex.length % 2 !== 0) {
            throw new Error('유효하지 않은 16진수 문자열입니다. 짝수 길이여야 합니다.');
        }

        if (!/^[0-9A-F]*$/.test(cleanHex)) {
            throw new Error('유효하지 않은 16진수 문자열입니다. 0-9, A-F만 허용됩니다.');
        }

        const bytes = [];
        for (let i = 0; i < cleanHex.length; i += 2) {
            bytes.push(parseInt(cleanHex.substr(i, 2), 16));
        }
        return new Uint8Array(bytes);
    }

    // Base64를 바이트 배열로 변환
    base64ToBytes(base64String) {
        try {
            const binaryString = atob(base64String.replace(/[\s\r\n]/g, ''));
            const bytes = new Uint8Array(binaryString.length);
            for (let i = 0; i < binaryString.length; i++) {
                bytes[i] = binaryString.charCodeAt(i);
            }
            return bytes;
        } catch (e) {
            throw new Error('유효하지 않은 Base64 문자열입니다.');
        }
    }

    // 바이트 배열을 16진수 문자열로 변환
    bytesToHexString(bytes) {
        return Array.from(bytes, byte => byte.toString(16).padStart(2, '0').toUpperCase()).join(' ');
    }

    // 메인 파싱 함수
    parse(input, inputType) {
        this.position = 0;
        
        switch (inputType) {
            case 'hex':
                this.data = this.hexStringToBytes(input);
                break;
            case 'base64':
                this.data = this.base64ToBytes(input);
                break;
            case 'bytes':
                this.data = input;
                break;
            default:
                throw new Error('지원하지 않는 입력 타입입니다.');
        }

        if (this.data.length === 0) {
            throw new Error('입력 데이터가 비어있습니다.');
        }

        // 기본 유효성 검사
        this.validateBasicStructure();

        const result = this.parseTLV(0);
        
        // 모든 데이터가 파싱되었는지 확인
        if (this.position < this.data.length) {
            console.warn(`경고: ${this.data.length - this.position}바이트의 미사용 데이터가 남아있습니다.`);
        }
        
        return result;
    }

    // 기본 구조 유효성 검사
    validateBasicStructure() {
        if (this.data.length < 2) {
            throw new Error('최소 2바이트(Tag + Length)가 필요합니다.');
        }
        
        // 첫 번째 바이트가 유효한 태그인지 확인
        const firstByte = this.data[0];
        if (firstByte === 0x00) {
            // EOC (End-of-contents)는 특별한 경우이므로 허용
            if (this.data.length >= 2 && this.data[1] === 0x00) {
                return; // 유효한 EOC
            }
            throw new Error('유효하지 않은 태그입니다. (0x00은 EOC에서만 사용 가능)');
        }
    }

    // TLV 구조 파싱
    parseTLV(level = 0) {
        if (this.position >= this.data.length) {
            throw new Error(`위치 ${this.position}에서 데이터가 부족합니다.`);
        }

        const startPos = this.position;
        
        // Tag 파싱
        const tag = this.parseTag();
        
        // Length 파싱
        const length = this.parseLength();
        
        // Value 파싱
        const valueStartPos = this.position;
        let children = null;
        let decodedValue = null;

        if (length.value === 0) {
            // 빈 값
            decodedValue = '';
        } else if (tag.constructed) {
            // Constructed 타입 - 자식 요소들 파싱
            children = [];
            const endPos = this.position + length.value;
            
            while (this.position < endPos) {
                if (this.position >= this.data.length) {
                    throw new Error(`구성된 요소의 자식을 파싱하는 중 데이터가 부족합니다. 위치: ${this.position}, 예상 끝: ${endPos}`);
                }
                children.push(this.parseTLV(level + 1));
            }
            
            if (this.position !== endPos) {
                throw new Error(`구성된 요소의 길이 불일치. 예상: ${endPos}, 실제: ${this.position}`);
            }
        } else {
            // Primitive 타입 - 값 디코딩
            if (this.position + length.value > this.data.length) {
                throw new Error(`값을 읽는 중 데이터가 부족합니다. 필요: ${length.value}, 사용 가능: ${this.data.length - this.position}`);
            }
            
            const valueBytes = this.data.slice(this.position, this.position + length.value);
            decodedValue = this.decodeValue(tag, valueBytes);
            
            // OCTET STRING인 경우 내부 TLV 구조 확인
            if (tag.class === 0 && tag.number === 4 && this.isValidTLVStructure(valueBytes)) {
                try {
                    children = this.parseEmbeddedTLV(valueBytes);
                } catch (e) {
                    // 파싱 실패 시 children은 null로 유지
                    console.warn('OCTET STRING 내부 TLV 파싱 실패:', e.message);
                }
            }
            
            this.position += length.value;
        }

        const endPos = this.position;
        const rawBytes = this.data.slice(startPos, endPos);

        return {
            tag: tag,
            length: length,
            value: {
                raw: Array.from(rawBytes),
                hex: this.bytesToHexString(rawBytes),
                decoded: decodedValue
            },
            children: children,
            level: level,
            startPosition: startPos,
            endPosition: endPos,
            totalLength: endPos - startPos
        };
    }

    // Tag 파싱
    parseTag() {
        if (this.position >= this.data.length) {
            throw new Error('Tag를 읽을 수 없습니다. 데이터가 부족합니다.');
        }

        const startPos = this.position;
        let tagBytes = [this.data[this.position++]];
        const firstByte = tagBytes[0];

        // Tag 클래스 (비트 7-6)
        const tagClass = (firstByte & 0xC0) >> 6;
        const classNames = ['Universal', 'Application', 'Context-specific', 'Private'];
        
        // Constructed 비트 (비트 5)
        const constructed = (firstByte & 0x20) !== 0;
        
        // Tag 번호 (비트 4-0)
        let tagNumber = firstByte & 0x1F;

        // Long form tag (tag number >= 31)
        if (tagNumber === 0x1F) {
            tagNumber = 0;
            let more = true;
            
            while (more && this.position < this.data.length) {
                const nextByte = this.data[this.position++];
                tagBytes.push(nextByte);
                
                more = (nextByte & 0x80) !== 0;
                tagNumber = (tagNumber << 7) | (nextByte & 0x7F);
            }
            
            if (more) {
                throw new Error('Long form tag가 완료되지 않았습니다.');
            }
        }

        return {
            bytes: tagBytes,
            hex: this.bytesToHexString(new Uint8Array(tagBytes)),
            class: tagClass,
            className: classNames[tagClass],
            constructed: constructed,
            number: tagNumber,
            meaning: this.getTagMeaning(tagClass, tagNumber, constructed)
        };
    }

    // Length 파싱
    parseLength() {
        if (this.position >= this.data.length) {
            throw new Error('Length를 읽을 수 없습니다. 데이터가 부족합니다.');
        }

        const startPos = this.position;
        const firstByte = this.data[this.position++];
        let lengthBytes = [firstByte];
        let length;

        if ((firstByte & 0x80) === 0) {
            // Short form (0-127)
            length = firstByte;
        } else if (firstByte === 0x80) {
            // Indefinite form (CER/BER만 허용)
            length = -1; // indefinite를 나타냄
        } else {
            // Long form
            const numOctets = firstByte & 0x7F;
            
            if (numOctets === 0) {
                throw new Error('유효하지 않은 length 인코딩입니다.');
            }
            
            if (numOctets > 4) {
                throw new Error('Length가 너무 큽니다. 최대 4바이트까지 지원합니다.');
            }
            
            if (this.position + numOctets > this.data.length) {
                throw new Error('Length 옥텟을 읽을 수 없습니다. 데이터가 부족합니다.');
            }

            length = 0;
            for (let i = 0; i < numOctets; i++) {
                const byte = this.data[this.position++];
                lengthBytes.push(byte);
                length = (length << 8) | byte;
            }

            if (length < 128) {
                throw new Error('불필요한 long form length입니다.');
            }
        }

        return {
            bytes: lengthBytes,
            hex: this.bytesToHexString(new Uint8Array(lengthBytes)),
            value: length,
            form: length === -1 ? 'indefinite' : (lengthBytes.length === 1 ? 'short' : 'long')
        };
    }

    // Tag 의미 해석
    getTagMeaning(tagClass, tagNumber, constructed) {
        if (tagClass === 0) { // Universal class
            const universalTags = {
                0: 'EOC (End-of-contents)',
                1: 'BOOLEAN',
                2: 'INTEGER',
                3: 'BIT STRING',
                4: 'OCTET STRING',
                5: 'NULL',
                6: 'OBJECT IDENTIFIER',
                7: 'Object Descriptor',
                8: 'EXTERNAL',
                9: 'REAL',
                10: 'ENUMERATED',
                11: 'EMBEDDED PDV',
                12: 'UTF8String',
                13: 'RELATIVE-OID',
                16: 'SEQUENCE',
                17: 'SET',
                18: 'NumericString',
                19: 'PrintableString',
                20: 'TeletexString',
                21: 'VideotexString',
                22: 'IA5String',
                23: 'UTCTime',
                24: 'GeneralizedTime',
                25: 'GraphicString',
                26: 'VisibleString',
                27: 'GeneralString',
                28: 'UniversalString',
                29: 'CHARACTER STRING',
                30: 'BMPString'
            };
            
            let meaning = universalTags[tagNumber] || `Universal [${tagNumber}]`;
            
            if (constructed) {
                if (tagNumber === 3) meaning = 'BIT STRING (constructed)';
                else if (tagNumber === 4) meaning = 'OCTET STRING (constructed)';
                else if (tagNumber === 16) meaning = 'SEQUENCE';
                else if (tagNumber === 17) meaning = 'SET';
                else meaning += ' (constructed)';
            }
            
            return meaning;
        } else if (tagClass === 1) {
            return `Application [${tagNumber}]${constructed ? ' (constructed)' : ''}`;
        } else if (tagClass === 2) {
            return `Context [${tagNumber}]${constructed ? ' (constructed)' : ''}`;
        } else if (tagClass === 3) {
            return `Private [${tagNumber}]${constructed ? ' (constructed)' : ''}`;
        }
        
        return 'Unknown';
    }

    // Value 디코딩
    decodeValue(tag, valueBytes) {
        if (valueBytes.length === 0) {
            return '';
        }

        const hexString = this.bytesToHexString(valueBytes);

        // Universal class 타입별 디코딩
        if (tag.class === 0) {
            switch (tag.number) {
                case 1: // BOOLEAN
                    return this.decodeBoolean(valueBytes);
                    
                case 2: // INTEGER
                    return this.decodeInteger(valueBytes);
                    
                case 3: // BIT STRING
                    return this.decodeBitString(valueBytes);
                    
                case 4: // OCTET STRING
                    return this.decodeOctetString(valueBytes);
                    
                case 5: // NULL
                    return 'NULL';
                    
                case 6: // OBJECT IDENTIFIER
                    return this.decodeObjectIdentifier(valueBytes);
                    
                case 9: // REAL
                    return this.decodeReal(valueBytes);
                    
                case 10: // ENUMERATED
                    return this.decodeInteger(valueBytes) + ' (ENUMERATED)';
                    
                case 12: // UTF8String
                    return this.decodeUTF8String(valueBytes);
                    
                case 13: // RELATIVE-OID
                    return this.decodeRelativeOID(valueBytes);
                    
                case 18: // NumericString
                case 19: // PrintableString
                case 22: // IA5String
                case 26: // VisibleString
                case 27: // GeneralString
                    return this.decodeString(valueBytes);
                    
                case 23: // UTCTime
                    return this.decodeUTCTime(valueBytes);
                    
                case 24: // GeneralizedTime
                    return this.decodeGeneralizedTime(valueBytes);
                    
                default:
                    // ASCII 출력 가능한 문자로만 구성되어 있는지 확인 (0x20-0x7F)
                    const isAsciiPrintable = valueBytes.length > 0 && Array.from(valueBytes).every(byte => byte >= 0x20 && byte <= 0x7F);
                    if (isAsciiPrintable) {
                        const asciiString = Array.from(valueBytes).map(byte => String.fromCharCode(byte)).join('');
                        return `Hex: ${hexString}\nASCII: "${asciiString}"`;
                    }
                    return `Hex: ${hexString}`;
            }
        }

        // 다른 클래스는 16진수로 표시 (ASCII 가능하면 함께 표시)
        const isAsciiPrintable = valueBytes.length > 0 && Array.from(valueBytes).every(byte => byte >= 0x20 && byte <= 0x7F);
        if (isAsciiPrintable) {
            const asciiString = Array.from(valueBytes).map(byte => String.fromCharCode(byte)).join('');
            return `Hex: ${hexString}\nASCII: "${asciiString}"`;
        }
        return `Hex: ${hexString}`;
    }

    // Boolean 디코딩
    decodeBoolean(bytes) {
        if (bytes.length !== 1) {
            return `Invalid BOOLEAN length (${bytes.length})`;
        }
        return bytes[0] === 0 ? 'FALSE' : 'TRUE';
    }

    // Integer 디코딩
    decodeInteger(bytes) {
        if (bytes.length === 0) {
            return 'Invalid INTEGER (empty)';
        }

        let value = 0;
        let negative = (bytes[0] & 0x80) !== 0;

        if (negative) {
            // Two's complement for negative numbers
            for (let i = 0; i < bytes.length; i++) {
                value = (value << 8) | (bytes[i] ^ 0xFF);
            }
            value = -(value + 1);
        } else {
            for (let i = 0; i < bytes.length; i++) {
                value = (value << 8) | bytes[i];
            }
        }

        const hexString = this.bytesToHexString(bytes);
        return `${value} (0x${hexString.replace(/\s/g, '')})`;
    }

    // Bit String 디코딩
    decodeBitString(bytes) {
        if (bytes.length === 0) {
            return 'Invalid BIT STRING (empty)';
        }

        const unusedBits = bytes[0];
        if (unusedBits > 7) {
            return `Invalid BIT STRING (unused bits: ${unusedBits})`;
        }

        const bitData = bytes.slice(1);
        const hexString = this.bytesToHexString(bitData);
        
        // 비트 문자열 생성
        let bitString = '';
        for (let i = 0; i < bitData.length; i++) {
            const byte = bitData[i];
            for (let j = 7; j >= 0; j--) {
                bitString += (byte >> j) & 1;
            }
        }

        // 사용하지 않는 비트 제거
        if (unusedBits > 0) {
            bitString = bitString.slice(0, -unusedBits);
        }

        return `${bitString} (${bitString.length} bits, ${unusedBits} unused, hex: ${hexString})`;
    }

    // Octet String 디코딩
    decodeOctetString(bytes) {
        const hexString = this.bytesToHexString(bytes);
        
        // ASCII 출력 가능한 문자로만 구성되어 있는지 확인 (0x20-0x7F)
        const isAsciiPrintable = bytes.length > 0 && Array.from(bytes).every(byte => byte >= 0x20 && byte <= 0x7F);
        
        let result = '';
        if (isAsciiPrintable) {
            const asciiString = Array.from(bytes).map(byte => String.fromCharCode(byte)).join('');
            result = `Hex: ${hexString}\nASCII: "${asciiString}"`;
        } else {
            result = `Hex: ${hexString}`;
        }
        
        // TLV 구조인지 확인
        if (this.isValidTLVStructure(bytes)) {
            result += '\n[Contains TLV structure]';
        }
        
        return result;
    }

    // 바이트 배열이 유효한 TLV 구조인지 검사
    isValidTLVStructure(bytes) {
        if (bytes.length < 2) return false;
        
        try {
            // 임시 파서 인스턴스로 검증
            const tempParser = new BERTLVParser();
            const originalData = this.data;
            const originalPosition = this.position;
            
            // 임시로 데이터 설정
            tempParser.data = bytes;
            tempParser.position = 0;
            
            // 기본 구조 검증
            tempParser.validateBasicStructure();
            
            // 첫 번째 TLV 요소 파싱 시도
            let totalParsed = 0;
            while (tempParser.position < bytes.length) {
                const startPos = tempParser.position;
                
                // Tag 파싱
                const tag = tempParser.parseTag();
                
                // Length 파싱
                const length = tempParser.parseLength();
                
                // indefinite length는 OCTET STRING 내부에서는 부적절
                if (length.value === -1) {
                    return false;
                }
                
                // Value 스킵
                if (tempParser.position + length.value > bytes.length) {
                    return false;
                }
                
                tempParser.position += length.value;
                totalParsed = tempParser.position;
                
                // 한 번의 완전한 TLV 구조가 파싱되었으면 성공
                if (totalParsed === bytes.length) {
                    return true;
                }
            }
            
            // 모든 바이트가 파싱되었으면 유효한 TLV 구조
            return totalParsed === bytes.length;
            
        } catch (e) {
            // 파싱 오류가 발생하면 TLV 구조가 아님
            return false;
        }
    }

    // OCTET STRING 내부의 TLV 구조 파싱
    parseEmbeddedTLV(bytes) {
        try {
            const originalData = this.data;
            const originalPosition = this.position;
            
            // 임시로 데이터 설정
            this.data = bytes;
            this.position = 0;
            
            const results = [];
            while (this.position < bytes.length) {
                const tlv = this.parseTLV(1); // level 1로 설정 (embedded)
                tlv.embedded = true; // embedded 표시
                results.push(tlv);
            }
            
            // 원래 데이터 복원
            this.data = originalData;
            this.position = originalPosition;
            
            return results;
            
        } catch (e) {
            // 원래 데이터 복원
            if (this.data !== bytes) {
                this.data = originalData;
                this.position = originalPosition;
            }
            throw e;
        }
    }

    // Object Identifier 디코딩
    decodeObjectIdentifier(bytes) {
        if (bytes.length === 0) {
            return 'Invalid OID (empty)';
        }

        const oids = [];
        let value = 0;
        let first = true;

        for (let i = 0; i < bytes.length; i++) {
            const byte = bytes[i];
            value = (value << 7) | (byte & 0x7F);

            if ((byte & 0x80) === 0) {
                if (first) {
                    // 첫 번째 두 컴포넌트는 특별한 인코딩
                    const firstComponent = Math.floor(value / 40);
                    const secondComponent = value % 40;
                    oids.push(firstComponent);
                    oids.push(secondComponent);
                    first = false;
                } else {
                    oids.push(value);
                }
                value = 0;
            }
        }

        const oidString = oids.join('.');
        return oidString;
    }

    // Relative OID 디코딩
    decodeRelativeOID(bytes) {
        if (bytes.length === 0) {
            return 'Invalid Relative OID (empty)';
        }

        const oids = [];
        let value = 0;

        for (let i = 0; i < bytes.length; i++) {
            const byte = bytes[i];
            value = (value << 7) | (byte & 0x7F);

            if ((byte & 0x80) === 0) {
                oids.push(value);
                value = 0;
            }
        }

        return oids.join('.');
    }

    // Real 디코딩 (기본적인 구현)
    decodeReal(bytes) {
        if (bytes.length === 0) {
            return '0 (REAL)';
        }

        const hexString = this.bytesToHexString(bytes);
        return `REAL (hex: ${hexString})`;
    }

    // UTF8 String 디코딩
    decodeUTF8String(bytes) {
        try {
            const decoder = new TextDecoder('utf-8');
            const text = decoder.decode(bytes);
            return `"${text}" (UTF8)`;
        } catch (e) {
            const hexString = this.bytesToHexString(bytes);
            return `Invalid UTF8 (hex: ${hexString})`;
        }
    }

    // 일반 문자열 디코딩
    decodeString(bytes) {
        let text = '';
        for (let i = 0; i < bytes.length; i++) {
            text += String.fromCharCode(bytes[i]);
        }
        return `"${text}"`;
    }

    // UTC Time 디코딩
    decodeUTCTime(bytes) {
        const timeString = this.decodeString(bytes).replace(/"/g, '');
        // YYMMDDHHMMSSZ 또는 YYMMDDHHMMSS+HHMM 형식
        try {
            let year = parseInt(timeString.substr(0, 2));
            // Y2K 처리: 50 이상이면 19xx, 미만이면 20xx
            year += (year >= 50) ? 1900 : 2000;
            
            const month = parseInt(timeString.substr(2, 2));
            const day = parseInt(timeString.substr(4, 2));
            const hour = parseInt(timeString.substr(6, 2));
            const minute = parseInt(timeString.substr(8, 2));
            const second = timeString.length >= 12 ? parseInt(timeString.substr(10, 2)) : 0;
            
            const date = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
            return `${date.toISOString()} (UTCTime: ${timeString})`;
        } catch (e) {
            return `Invalid UTCTime: ${timeString}`;
        }
    }

    // Generalized Time 디코딩
    decodeGeneralizedTime(bytes) {
        const timeString = this.decodeString(bytes).replace(/"/g, '');
        // YYYYMMDDHHMMSSZ 또는 YYYYMMDDHHMMSS.fZ 형식
        try {
            const year = parseInt(timeString.substr(0, 4));
            const month = parseInt(timeString.substr(4, 2));
            const day = parseInt(timeString.substr(6, 2));
            const hour = parseInt(timeString.substr(8, 2));
            const minute = parseInt(timeString.substr(10, 2));
            const second = timeString.length >= 14 ? parseInt(timeString.substr(12, 2)) : 0;
            
            const date = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
            return `${date.toISOString()} (GeneralizedTime: ${timeString})`;
        } catch (e) {
            return `Invalid GeneralizedTime: ${timeString}`;
        }
    }
}
