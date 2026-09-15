"use client"

import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

const chartData = [
  { tick: 1, value: 10 },
  { tick: 2, value: 10 }, // Valor repetido = Reta
  { tick: 3, value: 10 }, // Valor repetido = Reta
  { tick: 4, value: 25 }, // Começa a subir
  { tick: 5, value: 60 },
  { tick: 6, value: 150 },
]

const chartConfig = {
  value: {
    label: "Crescimento",
    color: "var(--primary)",
  },
} satisfies ChartConfig

export default function App() {
  return (
    <div className="p-8">
      <ChartContainer config={chartConfig} className="h-[300px] w-full">
        <AreaChart data={chartData}>
          <CartesianGrid vertical={false} />
          <XAxis dataKey="tick" />
          <ChartTooltip content={<ChartTooltipContent />} />
          <Area
            dataKey="value"
            type="monotone" // <--- Isso cria a curva suave
            stroke="hsl(var(--primary))"
            fill="hsl(var(--primary))"
            fillOpacity={0.2}
          />
        </AreaChart>
      </ChartContainer>
    </div>
  )
}
