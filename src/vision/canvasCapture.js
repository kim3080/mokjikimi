// C:\Users\User\Dev\mokjikimi\src\vision\canvasCapture.js

/**
 * Canvas 요소에서 이미지를 캡처하여 Base64 DataURL 및 Blob 객체로 반환
 * 
 * @param {HTMLCanvasElement} canvas - 캡처 대상 캔버스 엘리먼트
 * @param {Object} [options]
 * @param {string} [options.mimeType='image/jpeg'] - 이미지 MIME 타입 ('image/jpeg', 'image/png')
 * @param {number} [options.quality=0.85] - 이미지 품질 (0.0 ~ 1.0, JPEG인 경우)
 * @param {boolean} [options.withWatermark=true] - '목지키미 박제' 타임스탬프 워터마크 합성 여부
 * @returns {Promise<{ dataUrl: string, blob: Blob, width: number, height: number, timestamp: number }>}
 */
export const captureCanvasFrame = async (canvas, options = {}) => {
  if (!canvas || !(canvas instanceof HTMLCanvasElement)) {
    throw new Error('올바른 HTMLCanvasElement가 제공되지 않았습니다.');
  }

  const {
    mimeType = 'image/jpeg',
    quality = 0.85,
    withWatermark = true
  } = options;

  // 원본 캔버스를 건드리지 않고 워터마크를 합성하기 위한 오프스크린 임시 캔버스 생성
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = canvas.width;
  tempCanvas.height = canvas.height;
  const ctx = tempCanvas.getContext('2d');

  // 1. 현재 프레임 복사
  ctx.drawImage(canvas, 0, 0);

  // 2. 워터마크 및 경고 배지 합성
  if (withWatermark) {
    const timestampStr = new Date().toLocaleTimeString('ko-KR', { hour12: false });
    const padding = 16;

    // 상단 '자세 무너짐 박제' 배지
    ctx.fillStyle = 'rgba(239, 68, 68, 0.85)'; // 빨간색 반투명
    ctx.beginPath();
    ctx.roundRect(padding, padding, 180, 36, 8);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('⚠️ 목지키미 자세 박제', padding + 12, padding + 24);

    // 하단 시간 기록
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.beginPath();
    ctx.roundRect(padding, tempCanvas.height - 40, 160, 28, 6);
    ctx.fill();

    ctx.fillStyle = '#F3F4F6';
    ctx.font = '13px monospace';
    ctx.fillText(`🕒 ${timestampStr}`, padding + 10, tempCanvas.height - 22);
  }

  // 3. DataURL 생성
  const dataUrl = tempCanvas.toDataURL(mimeType, quality);

  // 4. Blob 생성 (비동기)
  const blob = await new Promise((resolve) => {
    tempCanvas.toBlob((b) => resolve(b), mimeType, quality);
  });

  return {
    dataUrl,
    blob,
    width: tempCanvas.width,
    height: tempCanvas.height,
    timestamp: Date.now()
  };
};

/**
 * 자세 무너짐 감지 및 자동 캡처 관리 컨트롤러
 * 
 * - 나쁜 자세가 일정 지속시간(threshold) 이상 유지될 때 자동 캡처 트리거
 * - 캡처 직후 연속 캡처 방지(cooldown) 적용
 * - 캡처 시각 효과(플래시 효과) 지원
 */
export class PostureCaptureController {
  /**
   * @param {Object} config
   * @param {number} [config.badPostureThresholdSec=3] - 나쁜 자세 몇 초 유지 시 캡처할지 (기본 3초)
   * @param {number} [config.cooldownSec=30] - 한 번 캡처 후 다음 캡처까지의 대기 시간(쿨다운) (기본 30초)
   * @param {Function} [config.onCapture] - 캡처 완료 시 호출되는 콜백 (captureResult, metadata) => void
   * @param {Function} [config.onWarningProgress] - 나쁜 자세 지속 중 카운트다운/게이지 콜백 (elapsedSec, totalThreshold) => void
   */
  constructor({
    badPostureThresholdSec = 3,
    cooldownSec = 30,
    onCapture = null,
    onWarningProgress = null
  } = {}) {
    this.badPostureThresholdSec = badPostureThresholdSec;
    this.cooldownSec = cooldownSec;
    this.onCapture = onCapture;
    this.onWarningProgress = onWarningProgress;

    this.badPostureStartTime = null; // 나쁜 자세가 시작된 타임스탬프
    this.lastCaptureTime = 0;        // 마지막으로 캡처한 타임스탬프
    this.isCapturing = false;
  }

  /**
   * AI 비전(MediaPipe) 분석 루프의 매 프레임마다 호출하여 상태를 업데이트합니다.
   * 
   * @param {HTMLCanvasElement} canvas - 캡처할 화면이 그려지는 캔버스
   * @param {Object} postureState - 현재 프레임의 자세 상태
   * @param {boolean} postureState.isBadPosture - 거북목/무너진 자세 여부
   * @param {string} [postureState.statusName='거북목 감지'] - 상태명 ('거북목 감지', '어깨 비대칭' 등)
   * @param {number} [postureState.neckAngle] - 측정된 목 각도
   */
  async updateFrame(canvas, { isBadPosture, statusName = '거북목 감지', neckAngle = null }) {
    const now = Date.now();

    // 1. 쿨다운 체크 (캡처 후 지정된 시간 동안은 재캡처 방지)
    const cooldownRemaining = (this.lastCaptureTime + this.cooldownSec * 1000) - now;
    if (cooldownRemaining > 0) {
      this.badPostureStartTime = null;
      return { state: 'cooldown', remainingSec: Math.ceil(cooldownRemaining / 1000) };
    }

    // 2. 바른 자세인 경우 -> 무너짐 타이머 초기화
    if (!isBadPosture) {
      if (this.badPostureStartTime !== null) {
        this.badPostureStartTime = null;
        if (this.onWarningProgress) this.onWarningProgress(0, this.badPostureThresholdSec);
      }
      return { state: 'normal' };
    }

    // 3. 나쁜 자세 시작 시각 기록
    if (this.badPostureStartTime === null) {
      this.badPostureStartTime = now;
    }

    // 4. 나쁜 자세 지속 시간 계산
    const elapsedSec = (now - this.badPostureStartTime) / 1000;
    if (this.onWarningProgress) {
      this.onWarningProgress(Math.min(elapsedSec, this.badPostureThresholdSec), this.badPostureThresholdSec);
    }

    // 5. 지정된 임계시간(예: 3초) 이상 지속 시 자동 캡처 실행
    if (elapsedSec >= this.badPostureThresholdSec && !this.isCapturing) {
      this.isCapturing = true;
      try {
        const captureResult = await captureCanvasFrame(canvas, { withWatermark: true });
        this.lastCaptureTime = Date.now();
        this.badPostureStartTime = null;

        const metadata = {
          statusName,
          neckAngle,
          durationSeconds: Math.round(elapsedSec),
          capturedAt: new Date().toISOString()
        };

        if (this.onCapture) {
          this.onCapture(captureResult, metadata);
        }

        return { state: 'captured', captureResult, metadata };
      } finally {
        this.isCapturing = false;
      }
    }

    return { 
      state: 'warning', 
      elapsedSec: parseFloat(elapsedSec.toFixed(1)),
      thresholdSec: this.badPostureThresholdSec 
    };
  }

  /**
   * 수동 강제 캡처 (테스트 버튼 또는 사용자 수동 박제용)
   */
  async triggerManualCapture(canvas, reason = '수동 박제') {
    const captureResult = await captureCanvasFrame(canvas, { withWatermark: true });
    this.lastCaptureTime = Date.now();

    const metadata = {
      statusName: reason,
      neckAngle: null,
      durationSeconds: 0,
      capturedAt: new Date().toISOString()
    };

    if (this.onCapture) {
      this.onCapture(captureResult, metadata);
    }

    return { captureResult, metadata };
  }
}
