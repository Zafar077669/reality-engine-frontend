import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ResponsiveContainer
} from "recharts"

import { useEffect, useState } from "react"
import { apiClient } from "../../api/client"

type Metric = {
  metric: "cpu" | "ram" | "disk"
  value: number
  created_at: string
}

type ChartRow = {
  time: string
  cpu?: number
  ram?: number
  disk?: number
}

export default function MetricsChart({ agentId }: { agentId: number }) {

  const [data, setData] = useState<ChartRow[]>([])
  const [loading, setLoading] = useState(true)

  // ==========================================================
  // INITIAL METRICS LOAD
  // ==========================================================

  const loadMetrics = async () => {

    try {

      const res = await apiClient.get(
        `/infra/metrics/${agentId}/history/`
      )

      const rows: Metric[] =
        Array.isArray(res.data)
          ? res.data
          : res.data?.results ?? []

      if (!rows.length) {
        setData([])
        return
      }

      const grouped: Record<string, ChartRow> = {}

      rows.forEach((m) => {

        const time = new Date(m.created_at).toLocaleTimeString()

        if (!grouped[time]) {
          grouped[time] = { time }
        }

        if (m.metric === "cpu") grouped[time].cpu = m.value
        if (m.metric === "ram") grouped[time].ram = m.value
        if (m.metric === "disk") grouped[time].disk = m.value

      })

      setData(Object.values(grouped))

    } catch (err) {

      console.error("Metrics load error:", err)

    } finally {

      setLoading(false)

    }

  }

  // ==========================================================
  // INITIAL LOAD
  // ==========================================================

  useEffect(() => {

    let mounted = true

    const load = async () => {
      await loadMetrics()
      if (!mounted) return
    }

    load()

    return () => {
      mounted = false
    }

  }, [agentId])

  // ==========================================================
  // REALTIME METRICS STREAM
  // ==========================================================

  useEffect(() => {

    const socket = new WebSocket(
      "ws://127.0.0.1:8000/ws/metrics/"
    )

    socket.onmessage = (event) => {

      try {

        const metric = JSON.parse(event.data)

        if (
          typeof metric.cpu !== "number" &&
          typeof metric.ram !== "number" &&
          typeof metric.disk !== "number"
        ) {
          return
        }

        const time = new Date().toLocaleTimeString()

        setData((prev) => {

          const next = [
            ...prev,
            {
              time,
              cpu: metric.cpu,
              ram: metric.ram,
              disk: metric.disk
            }
          ]

          // chart length limit
          return next.slice(-60)

        })

      } catch (err) {

        console.error("WebSocket metric parse error:", err)

      }

    }

    socket.onerror = (err) => {
      console.error("WebSocket error:", err)
    }

    socket.onclose = () => {
      console.warn("Metrics WebSocket closed")
    }

    return () => {
      socket.close()
    }

  }, [])

  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {

    return (
      <div className="h-[350px] flex items-center justify-center text-gray-500">
        Loading metrics...
      </div>
    )

  }

  if (!data.length) {

    return (
      <div className="h-[350px] flex items-center justify-center text-gray-500">
        No metrics data yet
      </div>
    )

  }

  // ==========================================================
  // CHART
  // ==========================================================

  return (

    <div className="bg-black border border-gray-800 rounded-xl p-6">

      <h2 className="text-white text-lg mb-4">
        System Metrics
      </h2>

      <ResponsiveContainer width="100%" height={350}>

        <LineChart data={data}>

          <CartesianGrid strokeDasharray="3 3" stroke="#222" />

          <XAxis dataKey="time" stroke="#888" />

          <YAxis domain={[0, 100]} stroke="#888" />

          <Tooltip />

          <Legend />

          <Line
            type="monotone"
            dataKey="cpu"
            stroke="#00e5ff"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />

          <Line
            type="monotone"
            dataKey="ram"
            stroke="#ff006e"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />

          <Line
            type="monotone"
            dataKey="disk"
            stroke="#ffaa00"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />

        </LineChart>

      </ResponsiveContainer>

    </div>

  )

}