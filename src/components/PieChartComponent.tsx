import React from 'react';

interface Slice {
  label: string;
  percentage: number;
  color: string;
}

interface PieChartProps {
  title: string;
  slices: Slice[];
  size?: number;
}

export const PieChartComponent: React.FC<PieChartProps> = ({ title, slices, size = 180 }) => {
  let cumulativePercentage = 0;

  function getCoordinatesForPercent(percent: number) {
    const x = Math.cos(2 * Math.PI * percent);
    const y = Math.sin(2 * Math.PI * percent);
    return [x, y];
  }

  const paths = slices.map((slice, index) => {
    const startPercent = cumulativePercentage / 100;
    cumulativePercentage += slice.percentage;
    const endPercent = cumulativePercentage / 100;

    const [startX, startY] = getCoordinatesForPercent(startPercent);
    const [endX, endY] = getCoordinatesForPercent(endPercent);

    const largeArcFlag = slice.percentage > 50 ? 1 : 0;

    // SVG path definition for wedge
    const pathData = [
      `M 0 0`,
      `L ${startX} ${startY}`,
      `A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY}`,
      `Z`
    ].join(' ');

    return (
      <path
        key={index}
        d={pathData}
        fill={slice.color}
        className="transition-all duration-300 hover:opacity-85 cursor-pointer"
      >
        <title>{slice.label}: {slice.percentage}%</title>
      </path>
    );
  });

  return (
    <div className="flex flex-col items-center bg-[#fff8f3] dark:bg-[#1b1512] p-4 rounded-xl border border-[#dec0b7]/40 dark:border-[#43352f]/60 shadow-xs">
      <span className="text-[12px] font-bold text-[#1d1b18] dark:text-[#f6efe9] uppercase tracking-wider mb-3 text-center">
        {title}
      </span>
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          viewBox="-1 -1 2 2"
          className="w-full h-full transform -rotate-90 drop-shadow-xs"
        >
          {paths}
          <circle cx="0" cy="0" r="0.45" className="fill-[#fff8f3] dark:fill-[#1b1512]" />
        </svg>
      </div>

      {/* Legend */}
      <div className="mt-3 flex flex-col gap-1.5 w-full text-[11px]">
        {slices.map((slice, i) => (
          <div key={i} className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 truncate">
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: slice.color }} />
              <span className="text-[#57423b] dark:text-[#d6c6be] truncate">{slice.label}</span>
            </div>
            <span className="font-bold text-[#1d1b18] dark:text-[#f6efe9] ml-2 shrink-0">{slice.percentage}%</span>
          </div>
        ))}
      </div>
    </div>
  );
};
