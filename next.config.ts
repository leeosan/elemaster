import type { NextConfig } from "next";

// 시뮬레이터 데모(public/simulator/buildNNN/)의 Unity WebGL 파일은 Brotli 로 미리 압축돼 있다(.br, 압축 풀기 대체 없음).
// 브라우저가 풀 수 있게 Content-Encoding: br 과 원래 파일 형식을 붙인다. 빌드 번호 폴더라 내용이 바뀌지 않으므로 1년 캐시.
// 확인: /simulator?diag=1 (같은 출처 fetch 로 헤더를 읽어 보여 줌). "br, br" 이면 Vercel 이 한 번 더 압축한 것 → 멈추고 보고.
const brotli = (pattern: string, type: string) => ({
  source: `/simulator/:build(build\\d+)/Build/:file(${pattern})`,
  headers: [
    { key: "Content-Encoding", value: "br" },
    { key: "Content-Type", value: type },
    { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
    { key: "Vary", value: "Accept-Encoding" },
  ],
});

const nextConfig: NextConfig = {
  // 기존 2D 실기 시뮬레이터(/silgi)는 2026-12-18 지움(사용자). 예전 주소·즐겨찾기는 3D 시뮬레이터 데모로 보낸다.
  async redirects() {
    // 소방기사(/sobang, 준비 중 안내뿐)는 2026-12-25 지움(사용자). 나중에 다시 만들 수 있어 임시(307)로 첫 화면에 보낸다.
    return [
      { source: "/silgi", destination: "/simulator", permanent: true },
      { source: "/sobang/:path*", destination: "/", permanent: false },
    ];
  },
  async headers() {
    return [
      brotli(".+\\.wasm\\.br", "application/wasm"),
      brotli(".+\\.js\\.br", "application/javascript"),
      brotli(".+\\.data\\.br", "application/octet-stream"),
      {
        source: "/simulator/:build(build\\d+)/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
};

export default nextConfig;
