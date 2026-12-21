"use client"
import React, { useState } from "react"
import { privateImageSrc, publicImageName } from "@/lib/private-image"

// 원본 문제 그림 (2026-12-22): 공개 저장소 주소가 안 열리면(비공개 저장소로 옮긴 2019년 이후 원본) 관리자 경로로 한 번 다시 연다.
// 관리자가 아니면 그 경로도 401 이라 그림이 비어 보인다. src/lib/private-image.ts 참고.
export default function OrigImg({ src, ...rest }: React.ImgHTMLAttributes<HTMLImageElement> & { src: string }) {
  const [failed, setFailed] = useState<string | null>(null)   // 공개 주소가 안 열린 src
  const name = publicImageName(src)
  const shown = failed === src && name ? privateImageSrc(name) : src
  // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
  return <img {...rest} src={shown} onError={() => { if (name && failed !== src) setFailed(src) }} />
}
