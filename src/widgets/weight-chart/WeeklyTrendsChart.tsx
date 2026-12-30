import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Line,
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
  weightKg: number | null
}

interface WeeklyTrendsChartProps {
  days: TrendDay[]
  calorieGoal?: number
  goalWeightKg?: number | null
}

const COLOR_BAR_SOFT = '#F3DDD3'
const COLOR_BAR_LAST = '#B8431F'
const COLOR_WEIGHT = '#5B6B3A'
const COLOR_BORDER = '#E5DAD2'
const COLOR_TEXT = '#6B5A4E'

export function WeeklyTrendsChart({
  days,
  calorieGoal,
  goalWeightKg,
}: WeeklyTrendsChartProps) {
  const lastIndex = days.length - 1
  const hasWeight = days.some((d) => d.weightKg != null)
  const showWeightGoal =
    hasWeight && typeof goalWeightKg === 'number' && goalWeightKg > 0

  const weightValues = days
    .map((d) => d.weightKg)
    .filter((v): v is number => v != null)

  if (showWeightGoal) weightValues.push(goalWeightKg as number)

  const wMin = weightValues.length ? Math.min(...weightValues) : 0
  const wMax = weightValues.length ? Math.max(...weightValues) : 1

  const wDomainMin = Math.floor(wMin) - 1
  const wDomainMax = Math.ceil(wMax) + 1

  const weightTicks: number[] = []
  for (let v = wDomainMin; v <= wDomainMax; v += 1) {
    weightTicks.push(v)
  }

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
        {hasWeight && (
          <span className="flex items-center gap-1.5">
            <span className="h-[2px] w-4 bg-success" />
            Weight
          </span>
        )}
        {showWeightGoal && (
          <span className="flex items-center gap-1.5">
            <span className="h-0 w-4 border-t border-dashed border-success" />
            Goal weight
          </span>
        )}
      </div>

      <div className="w-full overflow-x-auto outline-none [-webkit-tap-highlight-color:transparent]">
        <div className="h-64 min-w-[560px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={days}
              margin={{ top: 8, right: 8, bottom: 0, left: 0 }}
            >
              <CartesianGrid stroke={COLOR_BORDER} vertical={false} />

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
                yAxisId="calories"
                orientation="left"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 10, fill: COLOR_TEXT }}
                width={48}
                domain={[0, (dataMax: number) => Math.ceil(dataMax / 800) * 800]}
                tickFormatter={(v) => Number(v).toLocaleString('en-US')}
              />

              {hasWeight && (
                <YAxis
                  yAxisId="weight"
                  orientation="right"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 10, fill: COLOR_TEXT }}
                  width={40}
                  domain={[wDomainMin, wDomainMax]}
                  ticks={weightTicks}
                  tickFormatter={(v) => Number(v).toFixed(0)}
                />
              )}

              <Tooltip
                cursor={false}
                contentStyle={{
                  borderRadius: 12,
                  border: `1px solid ${COLOR_BORDER}`,
                  background: '#FFFFFF',
                  fontSize: 12,
                }}
                labelStyle={{ color: '#2B2420', fontWeight: 600 }}
                formatter={(value, name) => {
                  if (name === 'calories') {
                    return [
                      `${Number(value).toLocaleString('en-US')} kcal`,
                      'Calories',
                    ]
                  }
                  return [`${Number(value).toFixed(1)} kg`, 'Weight']
                }}
              />

              {typeof calorieGoal === 'number' && calorieGoal > 0 && (
                <ReferenceLine
                  yAxisId="calories"
                  y={calorieGoal}
                  stroke={COLOR_BAR_LAST}
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                />
              )}

              {showWeightGoal && (
                <ReferenceLine
                  yAxisId="weight"
                  y={goalWeightKg as number}
                  stroke={COLOR_WEIGHT}
                  strokeDasharray="4 4"
                  strokeWidth={1.5}
                />
              )}

              <Bar
                yAxisId="calories"
                dataKey="calories"
                name="calories"
                radius={[4, 4, 0, 0]}
                maxBarSize={22}
                isAnimationActive={false}
                shape={renderBarShape}
              />

              {hasWeight && (
                <Line
                  yAxisId="weight"
                  type="monotone"
                  dataKey="weightKg"
                  name="weightKg"
                  stroke={COLOR_WEIGHT}
                  strokeWidth={2}
                  strokeLinecap="round"
                  connectNulls
                  dot={{
                    r: 3,
                    fill: '#FFFFFF',
                    stroke: COLOR_WEIGHT,
                    strokeWidth: 2,
                  }}
                  activeDot={{ r: 5 }}
                  isAnimationActive={false}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}