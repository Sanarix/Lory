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

export interface TrendDay {
  label: string
  calories: number
}

interface WeeklyTrendsChartProps {
  days: TrendDay[]
  calorieGoal?: number
}

const COLOR_BAR_SOFT = '#F3DDD3'
const COLOR_BAR_LAST = '#B8431F'
const COLOR_BORDER = '#E5DAD2'
const COLOR_TEXT = '#6B5A4E'

export function WeeklyTrendsChart({
  days,
  calorieGoal,
}: WeeklyTrendsChartProps) {
  const lastIndex = days.length - 1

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
    <div>
      <div className="mb-2 flex items-center gap-4 text-xs text-text-secondary">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[2px] bg-accent" />
          Calories consumed
        </span>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={days}
            margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
          >
            <CartesianGrid
              stroke={COLOR_BORDER}
              vertical={false}
              strokeDasharray="0"
            />

            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 10, fill: COLOR_TEXT }}
              dy={8}
              interval={0}
              minTickGap={0}
              tickFormatter={(value: string) =>
                value.split(' ').pop() ?? value
              }
            />

            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fontSize: 10, fill: COLOR_TEXT }}
              width={48}
              domain={[0, (dataMax: number) => Math.ceil(dataMax / 800) * 800]}
              tickFormatter={(v) => v.toLocaleString('en-US')}
            />

            <Tooltip
              cursor={{ fill: '#F3EDE8' }}
              contentStyle={{
                borderRadius: 12,
                border: `1px solid ${COLOR_BORDER}`,
                background: '#FFFFFF',
                fontSize: 12,
              }}
              labelStyle={{ color: '#2B2420', fontWeight: 600 }}
              formatter={(value) => [
                `${Number(value).toLocaleString('en-US')} kcal`,
                'Calories consumed',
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