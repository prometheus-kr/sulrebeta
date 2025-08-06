// SULREBETA 메인 애플리케이션
class SULREBETAApp {
    constructor() {
        this.parser = new BERTLVParser();
        this.oidDatabase = new OIDDatabase();
        this.examples = new ExampleData();
        this.examples.loadAllExamples();
        
        this.initializeEventListeners();
        this.loadExampleOptions();
    }

    // 이벤트 리스너 초기화
    initializeEventListeners() {
        // 입력 타입 변경
        document.getElementById('inputType').addEventListener('change', (e) => {
            this.handleInputTypeChange(e.target.value);
        });

        // 예제 선택
        document.getElementById('exampleSelect').addEventListener('change', (e) => {
            if (e.target.value) {
                this.loadExample(e.target.value);
            }
        });

        // 파일 입력
        document.getElementById('fileInput').addEventListener('change', (e) => {
            this.handleFileInput(e);
        });

        // 버튼 이벤트
        document.getElementById('analyzeBtn').addEventListener('click', () => {
            this.analyzeTLV();
        });

        document.getElementById('clearBtn').addEventListener('click', () => {
            this.clearAll();
        });

        document.getElementById('copyHexBtn').addEventListener('click', () => {
            this.copyHexToClipboard();
        });

        // 트리 제어 버튼
        document.getElementById('expandAllBtn').addEventListener('click', () => {
            this.expandAllNodes();
        });

        document.getElementById('collapseAllBtn').addEventListener('click', () => {
            this.collapseAllNodes();
        });

        // 키보드 단축키
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                this.analyzeTLV();
            } else if (e.ctrlKey && e.key === 'Delete') {
                this.clearAll();
            }
        });
    }

    // 입력 타입 변경 처리
    handleInputTypeChange(inputType) {
        const hexInput = document.getElementById('hexInput');
        const fileInput = document.getElementById('fileInput');
        const convertedHex = document.getElementById('convertedHex');

        if (inputType === 'file') {
            hexInput.style.display = 'none';
            fileInput.style.display = 'block';
        } else {
            hexInput.style.display = 'block';
            fileInput.style.display = 'none';
            convertedHex.style.display = 'none';
            
            // 플레이스홀더 텍스트 변경
            if (inputType === 'hex') {
                hexInput.placeholder = 'BER-TLV 16진수 데이터를 입력하세요 (예: 30820122...)';
            } else if (inputType === 'base64') {
                hexInput.placeholder = 'Base64 인코딩된 데이터를 입력하세요 (예: MIEi...)';
            }
        }
    }

    // 파일 입력 처리
    async handleFileInput(event) {
        const file = event.target.files[0];
        if (!file) return;

        try {
            const arrayBuffer = await file.arrayBuffer();
            const bytes = new Uint8Array(arrayBuffer);
            
            // 16진수로 변환하여 표시
            const hexString = this.parser.bytesToHexString(bytes);
            document.getElementById('hexDisplay').textContent = hexString;
            document.getElementById('convertedHex').style.display = 'block';
            
            // 자동으로 분석 수행
            this.analyzeBinaryData(bytes);
            
        } catch (error) {
            this.showError(`파일 읽기 오류: ${error.message}`);
        }
    }

    // 예제 옵션 로드
    loadExampleOptions() {
        const select = document.getElementById('exampleSelect');
        const examples = this.examples.getAllExamples();
        
        // 기존 옵션 제거 (첫 번째 옵션 제외)
        while (select.children.length > 1) {
            select.removeChild(select.lastChild);
        }
        
        // 예제 옵션 추가
        Object.keys(examples).forEach(key => {
            const option = document.createElement('option');
            option.value = key;
            option.textContent = examples[key].name;
            select.appendChild(option);
        });
    }

    // 예제 로드
    loadExample(exampleKey) {
        const example = this.examples.getExample(exampleKey);
        if (!example) return;

        const inputType = document.getElementById('inputType');
        const hexInput = document.getElementById('hexInput');
        
        // 입력 타입을 hex로 변경
        inputType.value = 'hex';
        this.handleInputTypeChange('hex');
        
        // 예제 데이터 입력
        hexInput.value = example.data;
        
        // 설명 표시 (선택사항)
        console.log(`예제 로드됨: ${example.name} - ${example.explanation}`);
        
        // 자동으로 분석 수행
        this.analyzeTLV();
    }

    // TLV 분석 메인 함수
    analyzeTLV() {
        try {
            this.clearError();
            
            const inputType = document.getElementById('inputType').value;
            let inputData = '';
            
            if (inputType === 'file') {
                // 파일 입력의 경우 이미 처리됨
                return;
            } else {
                inputData = document.getElementById('hexInput').value.trim();
            }
            
            if (!inputData) {
                this.showError('입력 데이터가 없습니다.');
                return;
            }

            // 입력 타입에 따라 16진수 변환 표시
            if (inputType !== 'hex') {
                this.showConvertedHex(inputData, inputType);
            }

            // TLV 파싱
            const result = this.parser.parse(inputData, inputType);
            
            // 결과 표시
            this.displayResult(result);
            
        } catch (error) {
            this.showError(`분석 오류: ${error.message}`);
        }
    }

    // 바이너리 데이터 분석
    analyzeBinaryData(bytes) {
        try {
            this.clearError();
            
            const result = this.parser.parse(bytes, 'bytes');
            this.displayResult(result);
            
        } catch (error) {
            this.showError(`분석 오류: ${error.message}`);
        }
    }

    // 변환된 16진수 표시
    showConvertedHex(inputData, inputType) {
        try {
            let bytes;
            if (inputType === 'base64') {
                bytes = this.parser.base64ToBytes(inputData);
            } else {
                return; // 다른 타입은 아직 지원하지 않음
            }
            
            const hexString = this.parser.bytesToHexString(bytes);
            document.getElementById('hexDisplay').textContent = hexString;
            document.getElementById('convertedHex').style.display = 'block';
            
        } catch (error) {
            // 변환 오류는 무시하고 계속 진행
            console.warn('16진수 변환 오류:', error.message);
        }
    }

    // 결과 표시
    displayResult(result) {
        const resultSection = document.getElementById('resultSection');
        const treeContainer = document.getElementById('treeContainer');
        
        // 기존 결과 제거
        treeContainer.innerHTML = '';
        
        // 트리 구조 생성
        const treeNode = this.createTreeNode(result);
        treeContainer.appendChild(treeNode);
        
        // 결과 섹션 표시
        resultSection.style.display = 'block';
        
        // 결과로 스크롤
        resultSection.scrollIntoView({ behavior: 'smooth' });
    }

    // 트리 노드 생성
    createTreeNode(node) {
        const nodeElement = document.createElement('div');
        nodeElement.className = `tree-node level-${node.level}`;
        
        // 노드 헤더 생성
        const header = document.createElement('div');
        header.className = `node-header ${node.children ? 'constructed' : 'primitive'}`;
        
        // OCTET STRING with embedded TLV인 경우 특별한 클래스 추가
        if (node.tag.class === 0 && node.tag.number === 4 && node.children) {
            header.classList.add('octet-string-tlv');
        }
        
        // 토글 아이콘
        const toggleIcon = document.createElement('span');
        toggleIcon.className = `toggle-icon ${node.children ? 'expanded' : 'leaf'}`;
        
        // OCTET STRING with TLV의 경우 다른 아이콘 사용
        if (node.tag.class === 0 && node.tag.number === 4 && node.children) {
            toggleIcon.textContent = '📦'; // 패키지 아이콘으로 구분
        } else {
            toggleIcon.textContent = node.children ? '▼' : '●';
        }
        
        // 노드 내용
        const content = document.createElement('div');
        content.className = 'node-content';
        
        // Tag 정보
        const tagInfo = document.createElement('div');
        tagInfo.className = 'tag-info';
        
        const tagHex = document.createElement('div');
        tagHex.className = 'tag-hex clickable';
        tagHex.textContent = node.tag.hex;
        tagHex.title = '클릭하여 Raw Data 보기';
        
        const tagMeaning = document.createElement('div');
        tagMeaning.className = 'tag-meaning';
        tagMeaning.textContent = node.tag.meaning;
        
        // Tag 클릭 이벤트 - Raw Data 표시
        tagHex.addEventListener('click', (e) => {
            e.stopPropagation(); // 부모 이벤트 버블링 방지
            this.showRawDataModal(node);
        });
        
        tagInfo.appendChild(tagHex);
        tagInfo.appendChild(tagMeaning);
        
        // Length 정보
        const lengthInfo = document.createElement('div');
        lengthInfo.className = 'length-info';
        lengthInfo.textContent = `${node.length.hex} (${node.length.value})`;
        
        // Value 정보
        const valueInfo = document.createElement('div');
        valueInfo.className = 'value-info';
        
        if (!node.children) {
            const valueHex = document.createElement('div');
            valueHex.className = 'value-hex';
            const rawHex = this.parser.bytesToHexString(new Uint8Array(node.value.raw.slice(node.tag.bytes.length + node.length.bytes.length)));
            valueHex.textContent = rawHex || '(empty)';
            
            const valueDecoded = document.createElement('div');
            valueDecoded.className = 'value-decoded';
            
            // OID인 경우 특별 처리
            if (node.tag.number === 6 && node.tag.class === 0) {
                const oidAnalysis = this.oidDatabase.analyzeOID(node.value.decoded);
                
                const oidLink = document.createElement('a');
                oidLink.href = oidAnalysis.url;
                oidLink.target = '_blank';
                oidLink.className = 'oid-link';
                oidLink.textContent = oidAnalysis.oid;
                
                valueDecoded.appendChild(oidLink);
                
                if (oidAnalysis.description) {
                    const oidDesc = document.createElement('span');
                    oidDesc.className = 'oid-description';
                    oidDesc.textContent = ` (${oidAnalysis.description})`;
                    valueDecoded.appendChild(oidDesc);
                }
            } else {
                // 줄바꿈 문자가 있는 경우 DOM 요소로 분리해서 표시
                const decodedText = node.value.decoded || '(empty)';
                if (decodedText.includes('\n')) {
                    const lines = decodedText.split('\n');
                    valueDecoded.innerHTML = ''; // 내용 초기화
                    lines.forEach((line, index) => {
                        if (index > 0) {
                            valueDecoded.appendChild(document.createElement('br'));
                        }
                        const textNode = document.createTextNode(line);
                        valueDecoded.appendChild(textNode);
                    });
                } else {
                    valueDecoded.textContent = decodedText;
                }
            }
            
            valueInfo.appendChild(valueHex);
            valueInfo.appendChild(valueDecoded);
            
            // OCTET STRING with embedded TLV인 경우 추가 정보 표시
            if (node.tag.class === 0 && node.tag.number === 4 && node.children) {
                const embeddedInfo = document.createElement('div');
                embeddedInfo.className = 'embedded-tlv-info';
                embeddedInfo.textContent = `↳ Contains ${node.children.length} embedded TLV element${node.children.length !== 1 ? 's' : ''}`;
                valueInfo.appendChild(embeddedInfo);
            }
        } else {
            valueInfo.innerHTML = `<span class="value-decoded">${node.children.length} element${node.children.length !== 1 ? 's' : ''}</span>`;
        }
        
        content.appendChild(tagInfo);
        content.appendChild(lengthInfo);
        content.appendChild(valueInfo);
        
        header.appendChild(toggleIcon);
        header.appendChild(content);
        nodeElement.appendChild(header);
        
        // 자식 노드들 (Constructed인 경우)
        if (node.children) {
            const childrenContainer = document.createElement('div');
            childrenContainer.className = 'node-children';
            
            node.children.forEach(child => {
                childrenContainer.appendChild(this.createTreeNode(child));
            });
            
            nodeElement.appendChild(childrenContainer);
            
            // 토글 기능
            header.addEventListener('click', () => {
                const isExpanded = toggleIcon.classList.contains('expanded');
                if (isExpanded) {
                    toggleIcon.classList.remove('expanded');
                    if (node.tag.class === 0 && node.tag.number === 4 && node.children) {
                        toggleIcon.textContent = '📦';
                    } else {
                        toggleIcon.textContent = '▶';
                    }
                    childrenContainer.classList.add('collapsed');
                } else {
                    toggleIcon.classList.add('expanded');
                    if (node.tag.class === 0 && node.tag.number === 4 && node.children) {
                        toggleIcon.textContent = '📦';
                    } else {
                        toggleIcon.textContent = '▼';
                    }
                    childrenContainer.classList.remove('collapsed');
                }
            });
        }
        
        return nodeElement;
    }

    // Raw Data 모달 표시
    showRawDataModal(node) {
        // 기존 모달 제거
        const existingModal = document.getElementById('rawDataModal');
        if (existingModal) {
            existingModal.remove();
        }

        // 모달 배경
        const modalOverlay = document.createElement('div');
        modalOverlay.id = 'rawDataModal';
        modalOverlay.className = 'modal-overlay';
        
        // 모달 컨테이너
        const modalContainer = document.createElement('div');
        modalContainer.className = 'modal-container';
        
        // 모달 헤더
        const modalHeader = document.createElement('div');
        modalHeader.className = 'modal-header';
        
        const modalTitle = document.createElement('h3');
        modalTitle.textContent = `Raw Data - ${node.tag.meaning}`;
        
        const closeButton = document.createElement('button');
        closeButton.className = 'modal-close';
        closeButton.innerHTML = '✕';
        closeButton.addEventListener('click', () => {
            modalOverlay.remove();
        });
        
        modalHeader.appendChild(modalTitle);
        modalHeader.appendChild(closeButton);
        
        // 모달 내용
        const modalContent = document.createElement('div');
        modalContent.className = 'modal-content';
        
        // Tag 섹션
        const tagSection = document.createElement('div');
        tagSection.className = 'raw-data-section';
        tagSection.innerHTML = `
            <h4>Tag</h4>
            <div class="raw-data-hex">${node.tag.hex}</div>
            <div class="raw-data-info">
                Class: ${node.tag.className} (${node.tag.class})<br>
                Number: ${node.tag.number}<br>
                Constructed: ${node.tag.constructed ? 'Yes' : 'No'}
            </div>
        `;
        
        // Length 섹션
        const lengthSection = document.createElement('div');
        lengthSection.className = 'raw-data-section';
        lengthSection.innerHTML = `
            <h4>Length</h4>
            <div class="raw-data-hex">${node.length.hex}</div>
            <div class="raw-data-info">
                Value: ${node.length.value} bytes<br>
                Form: ${node.length.form}
            </div>
        `;
        
        // Value 섹션
        const valueSection = document.createElement('div');
        valueSection.className = 'raw-data-section';
        
        let valueHex = '';
        if (node.children) {
            // Constructed인 경우 - 자식들의 hex 데이터
            valueHex = node.children.map(child => child.value.hex).join(' ');
        } else {
            // Primitive인 경우 - value 부분만
            const fullRawBytes = new Uint8Array(node.value.raw);
            const tagLengthBytes = node.tag.bytes.length + node.length.bytes.length;
            const valueBytes = fullRawBytes.slice(tagLengthBytes);
            valueHex = this.parser.bytesToHexString(valueBytes);
        }
        
        valueSection.innerHTML = `
            <h4>Value</h4>
            <div class="raw-data-hex">${valueHex || '(empty)'}</div>
            <div class="raw-data-info">
                ${node.children ? `Contains ${node.children.length} child element${node.children.length !== 1 ? 's' : ''}` : `Decoded: ${node.value.decoded}`}
            </div>
        `;
        
        // 전체 TLV 섹션
        const tlvSection = document.createElement('div');
        tlvSection.className = 'raw-data-section';
        tlvSection.innerHTML = `
            <h4>Complete TLV</h4>
            <div class="raw-data-hex complete-tlv">${node.value.hex}</div>
            <div class="raw-data-info">
                Total length: ${node.totalLength} bytes<br>
                Position: ${node.startPosition} - ${node.endPosition}
            </div>
        `;
        
        // 복사 버튼
        const copySection = document.createElement('div');
        copySection.className = 'modal-actions';
        
        const copyTlvBtn = document.createElement('button');
        copyTlvBtn.className = 'copy-button';
        copyTlvBtn.textContent = 'Complete TLV 복사';
        copyTlvBtn.addEventListener('click', () => {
            this.copyToClipboard(node.value.hex);
        });
        
        const copyValueBtn = document.createElement('button');
        copyValueBtn.className = 'copy-button';
        copyValueBtn.textContent = 'Value만 복사';
        copyValueBtn.addEventListener('click', () => {
            this.copyToClipboard(valueHex);
        });
        
        copySection.appendChild(copyTlvBtn);
        copySection.appendChild(copyValueBtn);
        
        // 모달 조립
        modalContent.appendChild(tagSection);
        modalContent.appendChild(lengthSection);
        modalContent.appendChild(valueSection);
        modalContent.appendChild(tlvSection);
        modalContent.appendChild(copySection);
        
        modalContainer.appendChild(modalHeader);
        modalContainer.appendChild(modalContent);
        modalOverlay.appendChild(modalContainer);
        
        // 모달 이벤트
        modalOverlay.addEventListener('click', (e) => {
            if (e.target === modalOverlay) {
                modalOverlay.remove();
            }
        });
        
        document.addEventListener('keydown', function escHandler(e) {
            if (e.key === 'Escape') {
                modalOverlay.remove();
                document.removeEventListener('keydown', escHandler);
            }
        });
        
        document.body.appendChild(modalOverlay);
    }

    // 클립보드에 복사
    copyToClipboard(text) {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                this.showTemporaryMessage('클립보드에 복사되었습니다!');
            });
        } else {
            // 구형 브라우저 지원
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showTemporaryMessage('클립보드에 복사되었습니다!');
        }
    }

    // 모든 노드 펼치기
    expandAllNodes() {
        const treeContainer = document.getElementById('treeContainer');
        const allToggleIcons = treeContainer.querySelectorAll('.toggle-icon');
        const allChildrenContainers = treeContainer.querySelectorAll('.node-children');
        
        allToggleIcons.forEach(icon => {
            if (!icon.classList.contains('leaf')) {
                icon.classList.add('expanded');
                // 아이콘 텍스트 업데이트
                const parentHeader = icon.closest('.node-header');
                const isOctetStringTlv = parentHeader && parentHeader.classList.contains('octet-string-tlv');
                
                if (isOctetStringTlv) {
                    icon.textContent = '📦';
                } else {
                    icon.textContent = '▼';
                }
            }
        });
        
        allChildrenContainers.forEach(container => {
            container.classList.remove('collapsed');
        });
        
        this.showTemporaryMessage('모든 노드가 펼쳐졌습니다');
    }

    // 모든 노드 접기
    collapseAllNodes() {
        const treeContainer = document.getElementById('treeContainer');
        const allToggleIcons = treeContainer.querySelectorAll('.toggle-icon');
        const allChildrenContainers = treeContainer.querySelectorAll('.node-children');
        
        allToggleIcons.forEach(icon => {
            if (!icon.classList.contains('leaf')) {
                icon.classList.remove('expanded');
                // 아이콘 텍스트 업데이트
                const parentHeader = icon.closest('.node-header');
                const isOctetStringTlv = parentHeader && parentHeader.classList.contains('octet-string-tlv');
                
                if (isOctetStringTlv) {
                    icon.textContent = '📦';
                } else {
                    icon.textContent = '▶';
                }
            }
        });
        
        allChildrenContainers.forEach(container => {
            container.classList.add('collapsed');
        });
        
        this.showTemporaryMessage('모든 노드가 접혔습니다');
    }

    // 16진수 클립보드 복사
    copyHexToClipboard() {
        const hexDisplay = document.getElementById('hexDisplay');
        const text = hexDisplay.textContent;
        
        if (navigator.clipboard) {
            navigator.clipboard.writeText(text).then(() => {
                this.showTemporaryMessage('16진수가 클립보드에 복사되었습니다!');
            });
        } else {
            // 구형 브라우저 지원
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            this.showTemporaryMessage('16진수가 클립보드에 복사되었습니다!');
        }
    }

    // 임시 메시지 표시
    showTemporaryMessage(message) {
        const messageDiv = document.createElement('div');
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--success-green);
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            z-index: 1000;
            animation: fadeIn 0.3s ease-out;
        `;
        messageDiv.textContent = message;
        document.body.appendChild(messageDiv);
        
        setTimeout(() => {
            messageDiv.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => {
                document.body.removeChild(messageDiv);
            }, 300);
        }, 2000);
    }

    // 모든 입력 초기화
    clearAll() {
        document.getElementById('hexInput').value = '';
        document.getElementById('fileInput').value = '';
        document.getElementById('exampleSelect').selectedIndex = 0;
        document.getElementById('convertedHex').style.display = 'none';
        document.getElementById('resultSection').style.display = 'none';
        this.clearError();
    }

    // 오류 표시
    showError(message) {
        const errorSection = document.getElementById('errorSection');
        const errorMessage = document.getElementById('errorMessage');
        
        errorMessage.textContent = message;
        errorSection.style.display = 'block';
        
        // 결과 섹션 숨기기
        document.getElementById('resultSection').style.display = 'none';
        
        // 오류로 스크롤
        errorSection.scrollIntoView({ behavior: 'smooth' });
    }

    // 오류 제거
    clearError() {
        document.getElementById('errorSection').style.display = 'none';
    }
}

// 애플리케이션 초기화
document.addEventListener('DOMContentLoaded', () => {
    new SULREBETAApp();
    
    // 시작 메시지
    console.log('🔍 SULREBETA - Super Ultra Legendary Royal Elegant BER-TLV Analyzer');
    console.log('BER-TLV 데이터를 분석하여 구조화된 정보를 제공합니다.');
    console.log('지원 형식: Hex String, Base64, Binary File');
    console.log('키보드 단축키: Ctrl+Enter (분석), Ctrl+Delete (초기화)');
});
