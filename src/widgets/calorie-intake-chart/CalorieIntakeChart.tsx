import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Rectangle,
} from 'recharts'
import type { BarShapeProps } from 'recharts'

export interface CaloriePoint {
  date: string
  calories: number
}

interface CalorieIntakeChartProps {
  data: CaloriePoint[]
  calorieGoal?: number | null
}

const COLOR_BAR_SOFT = '#F3DDD3'
const COLOR_BAR_LAST = '#B8431F'
const COLOR_BORDER = '#E5DAD2'
const COLOR_TEXT = '#6B5A4E'

function formatDay(date: string): string {
  const d = new Date(`${date}T00:00:00`)
  return d.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' })
}

export function CalorieIntakeChart({
  data,
  calorieGoal,
}: CalorieIntakeChartProps) {
  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-text-secondary">
        No meals logged for this period.
      </div>
    )
  }

  const chartData = data.map((p) => ({
    label: formatDay(p.date),
    calories: p.calories,
  }))
  const lastIndex = chartData.length - 1

  const minWidth = Math.min(Math.max(560, chartData.length * 28), 2400)

  const renderBarShape = (props: BarShapeProps) => {
    const { index, ...rest } = props
    return (
      <Rectangle
        {...rest}
        fill={index === lastIndex ? COLOR_BAR_LAST : COLOR_BAR_SOFT}
      />
    )
  }

  return (
    <div className="w-full overflow-x-auto outline-none [-webkit-tap-highlight-color:transparent]">
      <div className="h-64" style={{ minWidth }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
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
              width={44}
              domain={[0, (dataMax: number) => Math.ceil(dataMax / 800) * 800]}
              tickFormatter={(v) => Number(v).toLocaleString('en-US')}
            />
            <Tooltip
              cursor={false}
              contentStyle={{
                borderRadius: 12,
                border: `1px solid ${COLOR_BORDER}`,
                background: '#FFFFFF',
                fontSize: 12,
              }}
              formatter={(value) => [
                `${Number(value).toLocaleString('en-US')} kcal`,
                'Calories',
              ]}
            />
            {typeof calorieGoal === 'number' && calorieGoal > 0 && (
              <ReferenceLine
                y={calorieGoal}
                stroke={COLOR_BAR_LAST}
                strokeDasharray="4 4"
                strokeWidth={1.5}
              />
            )}
            <Bar
              dataKey="calories"
              radius={[4, 4, 0, 0]}
              maxBarSize={22}
              isAnimationActive={false}
              shape={renderBarShape}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}