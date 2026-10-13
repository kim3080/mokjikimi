// C:\Users\User\Dev\mokjikimi\src\vision\mediapipeDetector.js

/**
 * 3, 4주차 핵심 모듈: MediaPipe 좌표 추출 및 거북목 판별 임계치 알고리즘
 * 
 * - 주요 관절 인덱스 (MediaPipe Pose 33 랜드마크 기준):
 *   0: 코 (Nose)
 *   7: 왼쪽 귀 (Left Ear)
 *   8: 오른쪽 귀 (Right Ear)
 *   11: 왼쪽 어깨 (Left Shoulder)
 *   12: 오른쪽 어깨 (Right Shoulder)
 */

export class PostureAnalyzer {
  constructor() {
    // 거북목 판정 임계치 (기본값)
    this.thresholds = {
      neckAngleWarning: 18.0, // 18도 이상이면 주의
      neckAngleDanger: 25.0,  // 25도 이상이면 거북목 심각 (무너짐)
      distanceDropRatio: 0.15 // 기준 대비 코-어깨 높이가 15% 이상 축소되면 자라목/수직 무너짐
    };

    // 영점 기준 자세 (Calibration baseline)
    this.baseline = null;
  }

  /**
   * 사용자의 현재 바른 자세를 영점(기준)으로 등록합니다.
   * @param {Array} landmarks - MediaPipe poseLandmarks
   */
  calibrate(landmarks) {
    if (!landmarks || landmarks.length < 13) return false;

    const nose = landmarks[0];
    const leftEar = landmarks[7];
    const rightEar = landmarks[8];
    const leftShoulder = landmarks[11];
    const rightShoulder = landmarks[12];

    const shoulderMidY = (leftShoulder.y + rightShoulder.y) / 2;
    const shoulderWidth = Math.hypot(leftShoulder.x - rightShoulder.x, leftShoulder.y - rightShoulder.y);
    const neckLength = Math.abs(shoulderMidY - nose.y);

    this.baseline = {
      shoulderMidY,
      shoulderWidth,
      neckLengthRatio: neckLength / (shoulderWidth || 1),
      calibratedAt: Date.now()
    };

    return true;
  }

  /**
   * 귀와 어깨 좌표를 이용해 목 기울기 각도(도 단위)를 계산합니다.
   * 수직축(0도)을 기준으로 목이 앞으로 얼마나 기울었는지 산출
   */
  calculateNeckAngle(ear, shoulder) {
    if (!ear || !shoulder) return 0;

    const dx = Math.abs(ear.x - shoulder.x);
    const dy = Math.abs(shoulder.y - ear.y);

    // dy가 0에 가까울 때(수평에 가까움) 예외 방지
    if (dy < 0.001) return 90;

    // 아크탄젠트로 라디안 계산 후 도로 변환
    const radians = Math.atan2(dx, dy);
    return (radians * 180) / Math.PI;
  }

  /**
   * MediaPipe Pose 33개 랜드마크를 분석하여 거북목 여부와 종합 점수를 평가합니다.
   * 
   * @param {Array} landmarks - MediaPipe 랜드마크 배열
   * @returns {Object} 자세 분석 결과
   */
  analyze(landmarks) {
    if (!landmarks || landmarks.length < 13) {
      return {
        detected: false,
        message: '사용자 신체(얼굴/어깨)가 감지되지 않았습니다.'
      };
    }

    const nose = landmarks[0];
    const leftEar = landmarks[7];
    const rightEar = landmarks[8];
    const leftShoulder = landmarks[11];
    const rightShoulder = landmarks[12];

    // 1. 신뢰도(Visibility) 검사
    const ear = (leftEar.visibility > rightEar.visibility) ? leftEar : rightEar;
    const shoulder = (leftShoulder.visibility > rightShoulder.visibility) ? leftShoulder : rightShoulder;

    // 2. 목 기울기 각도 계산
    const neckAngle = this.calculateNeckAngle(ear, shoulder);

    // 3. 어깨 수평도 (Shoulder Tilt) 계산
    const shoulderDeltaY = Math.abs(leftShoulder.y - rightShoulder.y);
    const shoulderWidth = Math.hypot(leftShoulder.x - rightShoulder.x, leftShoulder.y - rightShoulder.y);
    const shoulderTiltAngle = (Math.atan2(shoulderDeltaY, shoulderWidth) * 180) / Math.PI;

    // 4. 정면 코-어깨 수직 길이 비율 (자라목 축소 판정)
    const shoulderMidY = (leftShoulder.y + rightShoulder.y) / 2;
    const currentNeckLengthRatio = Math.abs(shoulderMidY - nose.y) / (shoulderWidth || 1);

    // 5. 기준점(Calibration) 대비 변화율 검사
    let verticalDropDetected = false;
    if (this.baseline) {
      const dropRatio = (this.baseline.neckLengthRatio - currentNeckLengthRatio) / this.baseline.neckLengthRatio;
      if (dropRatio > this.thresholds.distanceDropRatio) {
        verticalDropDetected = true;
      }
    }

    // 6. 거북목 판정 로직 (임계치 비교)
    let status = 'good'; // 'good' | 'warning' | 'bad'
    let statusText = '정상 자세';
    let isBadPosture = false;

    if (neckAngle >= this.thresholds.neckAngleDanger || verticalDropDetected) {
      status = 'bad';
      statusText = verticalDropDetected ? '거북목 심각 (목 수직 처짐)' : '거북목 심각 (과도한 전방 기울기)';
      isBadPosture = true;
    } else if (neckAngle >= this.thresholds.neckAngleWarning) {
      status = 'warning';
      statusText = '주의 (자세가 앞으로 쏠리는 중)';
      isBadPosture = false; // 주의 단계는 카운트만 경고, 캡처는 bad에서만
    }

    // 7. 실시간 자세 점수 산출 (100점 만점 기준 감점 방식)
    let score = 100;
    if (neckAngle > 10) {
      score -= (neckAngle - 10) * 2.5; // 10도 초과 시 1도당 2.5점 감점
    }
    if (shoulderTiltAngle > 5) {
      score -= (shoulderTiltAngle - 5) * 2; // 어깨 비대칭 5도 초과 시 감점
    }
    score = Math.max(0, Math.min(100, Math.round(score)));

    return {
      detected: true,
      isBadPosture,
      status,
      statusText,
      score,
      metrics: {
        neckAngle: parseFloat(neckAngle.toFixed(1)),
        shoulderTiltAngle: parseFloat(shoulderTiltAngle.toFixed(1)),
        neckLengthRatio: parseFloat(currentNeckLengthRatio.toFixed(3)),
        shoulderWidth: parseFloat(shoulderWidth.toFixed(3))
      },
      landmarks: {
        nose,
        ear,
        shoulder,
        leftShoulder,
        rightShoulder
      }
    };
  }

  /**
   * 캔버스 위에 스켈레톤(골격 선) 및 주요 랜드마크 포인트를 시각적으로 그립니다.
   * @param {CanvasRenderingContext2D} ctx
   * @param {HTMLCanvasElement} canvas
   * @param {Object} analysisResult
   * @param {boolean} [mirrored=false] - 웹캠 좌우 반전(미러 모드) 여부
   */
  drawSkeleton(ctx, canvas, analysisResult, mirrored = false) {
    if (!analysisResult || !analysisResult.detected) return;

    const { nose, ear, leftShoulder, rightShoulder } = analysisResult.landmarks;
    const w = canvas.width;
    const h = canvas.height;

    // 미러 모드 지원 좌표 매핑 함수
    const getX = (pt) => (mirrored ? (1 - pt.x) * w : pt.x * w);
    const getY = (pt) => pt.y * h;

    ctx.save();

    // 상태에 따른 스켈레톤 색상
    const strokeColor = analysisResult.status === 'bad' 
      ? '#ef4444' 
      : analysisResult.status === 'warning' 
        ? '#f59e0b' 
        : '#10b981';

    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 3;
    ctx.fillStyle = strokeColor;

    // 1. 어깨선 그리기 (11 <-> 12)
    ctx.beginPath();
    ctx.moveTo(getX(leftShoulder), getY(leftShoulder));
    ctx.lineTo(getX(rightShoulder), getY(rightShoulder));
    ctx.stroke();

    // 2. 어깨 중심선에서 코(목 라인) 연결선
    const midX = (getX(leftShoulder) + getX(rightShoulder)) / 2;
    const midY = (getY(leftShoulder) + getY(rightShoulder)) / 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(midX, midY);
    ctx.lineTo(getX(nose), getY(nose));
    ctx.stroke();
    ctx.setLineDash([]);

    // 3. 귀-어깨 기울기 가이드선
    ctx.beginPath();
    ctx.moveTo(getX(ear), getY(ear));
    ctx.lineTo(getX(ear), getY(ear) + 60); // 수직 기준 점선
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.setLineDash([2, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // 4. 주요 관절 포인트 마커
    const points = [nose, ear, leftShoulder, rightShoulder];
    points.forEach((pt) => {
      ctx.beginPath();
      ctx.arc(getX(pt), getY(pt), 6, 0, 2 * Math.PI);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = strokeColor;
      ctx.stroke();
    });

    // 5. 목 각도 텍스트 오버레이
    ctx.font = 'bold 14px monospace';
    ctx.fillStyle = strokeColor;
    ctx.fillText(
      `${analysisResult.metrics.neckAngle}°`, 
      getX(ear) + 12, 
      getY(ear) + 5
    );

    ctx.restore();
  }
}
