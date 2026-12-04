"use client";

import { useEffect, useRef, useState } from "react";
import { onSnapshot, orderBy, query } from "firebase/firestore";
import {
  HEARTBEAT_INTERVAL_MS,
  joinRoom,
  leaveRoom,
  membersCol,
  roomRef,
  sendHeartbeat,
  type Member,
  type Room,
} from "@/lib/room";

// ----------------------------------------------------
// 스터디룸 실시간 구독 + 입장/퇴장 + 접속 유지(heartbeat)
// ----------------------------------------------------
export function useStudyRoom(roomId: string, uid: string | null, nickname: string) {
  const [room, setRoom] = useState<Room | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // 로컬 시계와 서버 시계의 차이(ms). 서버 시각 ≈ Date.now() + serverOffsetMs
  const [serverOffsetMs, setServerOffsetMs] = useState(0);
  const [joined, setJoined] = useState(false);
  const heartbeatSentAtRef = useRef<number | null>(null);

  const roomExists = room !== null;

  // 1. 방 문서 구독
  useEffect(() => {
    if (!uid) return;
    return onSnapshot(
      roomRef(roomId),
      (snap) => {
        setIsLoading(false);
        if (!snap.exists()) {
          setNotFound(true);
          setRoom(null);
          return;
        }
        setNotFound(false);
        // 내가 방금 쓴 serverTimestamp 는 서버 확정 전까지 추정값으로 표시
        const data = snap.data({ serverTimestamps: "estimate" });
        setRoom({ id: snap.id, ...data } as Room);
      },
      (err) => {
        console.error("스터디룸 구독 실패:", err);
        setIsLoading(false);
        setError("스터디룸 정보를 불러오지 못했습니다.");
      }
    );
  }, [roomId, uid]);

  // 2. 입장한 뒤에만 참가자 목록을 구독합니다.
  useEffect(() => {
    if (!uid || !joined) return;
    const q = query(membersCol(roomId), orderBy("joinedAt", "asc"));
    return onSnapshot(
      q,
      { includeMetadataChanges: true },
      (snap) => {
        setMembers(
          snap.docs.map((d) => ({ uid: d.id, ...d.data({ serverTimestamps: "estimate" }) }) as Member)
        );

        const mine = snap.docs.find((d) => d.id === uid);
        const sentAt = heartbeatSentAtRef.current;
        if (mine && sentAt !== null && !mine.metadata.hasPendingWrites) {
          const serverMs = mine.get("lastSeen")?.toMillis?.();
          if (typeof serverMs === "number") {
            // 요청~응답 왕복의 중간 시점을 서버 기록 시각으로 간주
            setServerOffsetMs(serverMs - (sentAt + Date.now()) / 2);
          }
          heartbeatSentAtRef.current = null;
        }
      },
      (err) => {
        console.error("참가자 목록 구독 실패:", err);
        setError("참가자 목록을 불러오지 못했습니다.");
      }
    );
  }, [roomId, uid, joined]);

  // 3. 입장 → heartbeat 주기 전송. 퇴장해도 참가자 문서는 남겨 다시 들어오면 같은 세션입니다.
  useEffect(() => {
    if (!uid || !nickname || !roomExists) return;
    let cancelled = false;
    setJoined(false);

    const beat = () => {
      heartbeatSentAtRef.current = Date.now();
      sendHeartbeat(roomId, uid).catch((err) => console.error("heartbeat 실패:", err));
    };

    let intervalId = 0;
    joinRoom(roomId, uid, nickname)
      .then(() => {
        if (cancelled) return;
        setJoined(true);
        beat();
        intervalId = window.setInterval(beat, HEARTBEAT_INTERVAL_MS);
      })
      .catch((err) => {
        console.error("스터디룸 입장 실패:", err);
        if (!cancelled) setError("스터디룸 입장에 실패했습니다.");
      });

    // 새로고침으로 페이지가 바뀔 때 자리를 지우지 않습니다. 돌아온 탭이 같은 문서를 이어 받습니다.
    const handlePageHide = () => {
      leaveRoom(roomId, uid).catch(() => {});
    };
    window.addEventListener("pagehide", handlePageHide);

    return () => {
      cancelled = true;
      setJoined(false);
      if (intervalId) window.clearInterval(intervalId);
      window.removeEventListener("pagehide", handlePageHide);
      leaveRoom(roomId, uid).catch(() => {});
    };
  }, [roomId, uid, nickname, roomExists]);

  return { room, members, isLoading: isLoading && !!uid, notFound, error, serverOffsetMs };
}
