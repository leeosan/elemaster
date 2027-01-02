'use client';

import { Fragment, useState, useMemo } from 'react';
import { CONFIGS, GRAY_LABELS, cellToMinterm, getGroupRects, reasonOf, simplify, type CellValue } from '@/lib/karnaugh';
import Explain from './Explain';
import { Term } from './Term';

// ============================================================================
// 컴포넌트
// ============================================================================
const CELL = 56;
const HEADER = 56;

export default function KarnaughMap() {
  const [varCount, setVarCount] = useState<2 | 3 | 4>(3);
  const [values, setValues] = useState<CellValue[]>(() => Array(8).fill(0));

  const config = CONFIGS[varCount];
  const numRows = 1 << config.rowBits;
  const numCols = 1 << config.colBits;

  const result = useMemo(() => simplify(values, config), [values, config]);
  const { expr, groups } = result;

  const handleVarChange = (n: 2 | 3 | 4) => {
    setVarCount(n);
    setValues(Array(1 << n).fill(0));
  };

  const cycleValue = (m: number) => {
    const nv = [...values];
    nv[m] = nv[m] === 0 ? 1 : nv[m] === 1 ? 'X' : 0;
    setValues(nv);
  };

  const reset = () => setValues(Array(1 << varCount).fill(0));

  const totalW = HEADER + numCols * CELL;
  const totalH = HEADER + numRows * CELL;

  const colHeaders = config.colBits === 2 ? GRAY_LABELS : ['0', '1'];
  const rowHeaders = config.rowBits === 2 ? GRAY_LABELS : ['0', '1'];

  return (
    <div className="space-y-4">
      {/* 변수 개수 선택 */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
        <div className="text-sm font-semibold mb-2 text-gray-700">변수 개수</div>
        <div className="flex gap-2 items-center">
          {([2, 3, 4] as const).map(n => (
            <button
              key={n}
              onClick={() => handleVarChange(n)}
              className={`px-5 py-2 rounded-lg font-medium text-sm transition ${
                varCount === n ? 'bg-blue-600 text-white shadow' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
              }`}
            >
              {n}변수
            </button>
          ))}
          <button
            onClick={reset}
            className="ml-auto px-4 py-2 rounded-lg font-medium text-sm bg-gray-100 hover:bg-gray-200 text-gray-600"
          >
            초기화
          </button>
        </div>
      </div>

      {/* 진리표 + 카르노맵 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* 진리표 */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="text-sm font-semibold mb-3 text-gray-700">
            진리표 <span className="text-xs text-gray-400 font-normal">(클릭: 0 → 1 → X → 0)</span>
          </div>
          <div className="overflow-auto">
            <table className="border-collapse text-sm">
              <thead>
                <tr>
                  <th className="border border-gray-300 bg-gray-50 px-2 py-1.5 text-gray-500 text-xs">#</th>
                  {config.vars.map(v => (
                    <th key={v} className="border border-gray-300 bg-gray-50 px-3 py-1.5 font-mono">{v}</th>
                  ))}
                  <th className="border border-gray-300 bg-gray-50 px-3 py-1.5 font-mono">F</th>
                </tr>
              </thead>
              <tbody>
                {values.map((v, i) => {
                  const bits = i.toString(2).padStart(varCount, '0').split('').map(Number);
                  return (
                    <tr key={i}>
                      <td className="border border-gray-300 px-2 py-1 text-center font-mono text-gray-400 text-xs">{i}</td>
                      {bits.map((b, j) => (
                        <td key={j} className="border border-gray-300 px-3 py-1 text-center font-mono text-gray-600">{b}</td>
                      ))}
                      <td
                        onClick={() => cycleValue(i)}
                        className={`border border-gray-300 px-3 py-1 text-center font-mono font-bold cursor-pointer hover:bg-blue-50 transition ${
                          v === 1 ? 'text-red-600' : v === 'X' ? 'text-purple-600' : 'text-gray-300'
                        }`}
                      >
                        {v}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* 카르노맵 */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <div className="text-sm font-semibold mb-3 text-gray-700">카르노맵</div>
          <div className="overflow-auto">
            <div className="relative inline-block" style={{ width: totalW, height: totalH }}>
              <table className="border-collapse" style={{ width: totalW, height: totalH }}>
                <tbody>
                  {/* 헤더 행 */}
                  <tr>
                    {/* 대각선 분할 좌상단 셀 */}
                    <th
                      className="relative border border-gray-400 bg-gray-50 p-0"
                      style={{ width: HEADER, height: HEADER }}
                    >
                      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                        <line
                          x1="0" y1="0" x2="100" y2="100"
                          stroke="#6B7280" strokeWidth="1.5"
                          vectorEffect="non-scaling-stroke"
                        />
                      </svg>
                      <span className="absolute top-1 right-2 text-sm font-mono font-bold text-gray-700">{config.colLabel}</span>
                      <span className="absolute bottom-1 left-2 text-sm font-mono font-bold text-gray-700">{config.rowLabel}</span>
                    </th>
                    {colHeaders.map((h, i) => (
                      <th
                        key={i}
                        className="border border-gray-400 bg-gray-50 font-mono text-sm font-bold text-gray-700"
                        style={{ width: CELL, height: HEADER }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                  {/* 데이터 행 */}
                  {Array.from({ length: numRows }).map((_, row) => (
                    <tr key={row}>
                      <th
                        className="border border-gray-400 bg-gray-50 font-mono text-sm font-bold text-gray-700"
                        style={{ width: HEADER, height: CELL }}
                      >
                        {rowHeaders[row]}
                      </th>
                      {Array.from({ length: numCols }).map((_, col) => {
                        const m = cellToMinterm(row, col, config);
                        const v = values[m];
                        return (
                          <td
                            key={col}
                            onClick={() => cycleValue(m)}
                            className={`relative border border-gray-400 text-center font-mono font-bold cursor-pointer hover:bg-blue-50 transition ${
                              v === 1 ? 'text-red-600 text-xl' : v === 'X' ? 'text-purple-600 text-xl' : 'text-gray-300 text-xl'
                            }`}
                            style={{ width: CELL, height: CELL }}
                          >
                            <span className="absolute top-0.5 left-1 text-[10px] text-gray-400 font-normal">{m}</span>
                            {v}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* 묶음 SVG 오버레이 */}
              <svg
                className="absolute pointer-events-none"
                style={{ left: 0, top: 0 }}
                width={totalW}
                height={totalH}
              >
                {groups.flatMap((g, gi) => {
                  const rects = getGroupRects(g.cells, config);
                  const inset = 4 + gi * 3; // 여러 그룹 겹침 시 차등 오프셋
                  return rects.map((r, ri) => {
                    const x = HEADER + r.col * CELL + inset;
                    const y = HEADER + r.row * CELL + inset;
                    const w = r.colSpan * CELL - 2 * inset;
                    const h = r.rowSpan * CELL - 2 * inset;
                    const rx = Math.min(w, h) / 2;
                    return (
                      <rect
                        key={`${gi}-${ri}`}
                        x={x} y={y} width={w} height={h}
                        rx={rx} ry={rx}
                        fill="none"
                        stroke={g.color}
                        strokeWidth={2.5}
                      />
                    );
                  });
                })}
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* 간소화 결과 */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 p-6 rounded-xl">
        <div className="text-sm font-semibold text-gray-700 mb-3">✨ 간소화 결과 (SOP)</div>
        <div className="text-2xl font-mono font-bold text-blue-900">F = {groups.length === 0 ? expr : groups.map((g, i) => (
            <Fragment key={g.prime}>{i > 0 && ' + '}<Term kept={reasonOf(g.cells, config).kept} /></Fragment>
          ))}</div>

        {groups.length > 0 && (
          <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-2">
            {groups.map((g, i) => (
              <div key={i} className="flex items-center gap-2 bg-white/70 px-3 py-2 rounded-lg">
                <div
                  className="w-4 h-4 rounded-full border-2 flex-shrink-0"
                  style={{ borderColor: g.color }}
                />
                <span className="font-mono text-sm font-semibold text-gray-800"><Term kept={reasonOf(g.cells, config).kept} /></span>
                <span className="text-xs text-gray-500">({g.cells.length}칸)</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <Explain values={values} config={config} result={result} onExample={setValues} />

      {/* 사용법 */}
      <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg text-sm text-gray-700">
        💡 <b>사용법</b>: F 값을 클릭하면{' '}
        <span className="text-gray-400 font-mono">0</span> →{' '}
        <span className="text-red-600 font-mono font-bold">1</span> →{' '}
        <span className="text-purple-600 font-mono font-bold">X</span>(무관항) →{' '}
        <span className="text-gray-400 font-mono">0</span> 순서로 변경됩니다.
        시험 표준: 변수 <span className="font-mono font-bold">a, b, c, d</span>,
        그레이 코드 <span className="font-mono">00 → 01 → 11 → 10</span>.
      </div>
    </div>
  );
}
