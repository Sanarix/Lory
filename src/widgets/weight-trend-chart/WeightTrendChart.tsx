import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'

export interface WeightPoint {
  date: string
  weightKg: number
}

interface WeightTrendChartProps {
  data: WeightPoint[]
}

const COLOR_LINE = '#5B6B3A'
const COLOR_BORDER = '#E5DAD2'
const COLOR_TEXT = '#6B5A4E'

function formatDay(date: string): string {
  const d = new Date(`${date}T00:00:00`)
  return d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' })
}

export function WeightTrendChart({ data }: WeightTrendChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-text-secondary">
        No weight data for this period.
      </div>
    )
  }

  const chartData = data.map((p) => ({
    label: formatDay(p.date),
    weightKg: p.weightKg,
  }))

  const minWidth = Math.max(560, chartData.length * 28)

  return (
    <div className="w-full overflow-x-auto outline-none [-webkit-tap-highlight-color:transparent]">
      <div className="h-64" style={{ minWidth }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={chartData}
            margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
          >
            <CartesianGrid stroke={COLOR_BORDER} vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 10, fill: COLOR_TEXT }}
              dy={8}
              interval="preserveStartEnd"
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 10, fill: COLOR_TEXT }}
              width={40}
              domain={[
                (dataMin: number) => Math.floor(dataMin) - 1,
                (dataMax: number) => Math.ceil(dataMax) + 1,
              ]}
              tickFormatter={(v) => Number(v).toFixed(1)}
            />
            <Tooltip
              cursor={false}
              contentStyle={{
                borderRadius: 12,
                border: `1px solid ${COLOR_BORDER}`,
                background: '#FFFFFF',
                fontSize: 12,
              }}
              formatter={(value) => [`${Number(value).toFixed(1)} kg`, 'Weight']}
            />
            <Line
              type="monotone"
              dataKey="weightKg"
              stroke={COLOR_LINE}
              strokeWidth={2}
              dot={{ r: 3, fill: '#FFFFFF', stroke: COLOR_LINE, strokeWidth: 2 }}
              activeDot={{ r: 5 }}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}