import DashboardLayout from "../layout/DashboardLayout"

import { useEffect, useState, useCallback, useRef } from "react"

import { fetchSignals } from "../api/signals"
import { fetchDashboardStats } from "../api/stats"

import type { Signal } from "../types/signal"
import type { DashboardStats } from "../types/stats"

import { SignalsTable } from "../components/dashboard/SignalsTable"
import { StatsCards } from "../components/dashboard/StatsCards"
import { LiveControls } from "../components/dashboard/LiveControls"

import MetricsChart from "../components/dashboard/MetricsChart"
import IncidentTimeline from "../components/dashboard/IncidentTimeline"

import { ServerCard } from "../components/dashboard/StatsCards"


export default function Dashboard() {

  // ---------------- STATE ----------------

  const [signals, setSignals] = useState<Signal[]>([])
  const [stats, setStats] = useState<DashboardStats | null>(null)

  // Servers health (HealthGauge uchun)
  const [servers] = useState([
    {
      id: 1,
      name: "local-dev-agent",
      health_score: 82,
      last_seen_at: new Date().toISOString()
    }
  ])

  const [loading, setLoading] = useState(true)
  const [isLive, setIsLive] = useState(true)

  const [lastUpdated, setLastUpdated] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  const wsRef = useRef<WebSocket | null>(null)

  // ---------------- DATA FETCH ----------------

  const loadDashboardData = useCallback(async () => {

    try {

      const response: any = await fetchSignals()

      const signalsData =
        response?.results
          ? response.results
          : Array.isArray(response)
          ? response
          : []

      setSignals(signalsData)

      try {

        const statsData = await fetchDashboardStats()
        setStats(statsData)

      } catch (statsErr) {

        console.warn("Stats yuklanmadi:", statsErr)

      }

      setLastUpdated(Date.now())
      setError(null)

    } catch (err) {

      console.error("Dashboard yuklash xatosi:", err)
      setError("Ma'lumotlarni yangilab bo'lmadi")

    } finally {

      setLoading(false)

    }

  }, [])

  // ---------------- POLLING ----------------

  useEffect(() => {

    loadDashboardData()

    let interval: number | undefined

    if (isLive) {
      interval = window.setInterval(loadDashboardData, 5000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }

  }, [isLive, loadDashboardData])

  // ---------------- WEBSOCKET ----------------

  useEffect(() => {

    if (!isLive) return

    let reconnectTimeout: any

    const connect = () => {

      const socket = new WebSocket("ws://127.0.0.1:8000/ws/signals/")

      wsRef.current = socket

      socket.onopen = () => {
        console.log("⚡ Reality Engine WebSocket connected")
      }

      socket.onmessage = (event) => {

        try {

          const data: Signal = JSON.parse(event.data)

          setSignals(prev => {

            if (prev.find(s => s.id === data.id)) {
              return prev
            }

            return [data, ...prev]

          })

          setLastUpdated(Date.now())

        } catch (err) {

          console.error("WebSocket parse error:", err)

        }

      }

      socket.onerror = (err) => {
        console.error("WebSocket error:", err)
      }

      socket.onclose = () => {

        console.warn("WebSocket closed. Reconnecting in 3s...")

        reconnectTimeout = setTimeout(connect, 3000)

      }

    }

    connect()

    return () => {

      if (wsRef.current) {
        wsRef.current.close()
      }

      if (reconnectTimeout) {
        clearTimeout(reconnectTimeout)
      }

    }

  }, [isLive])

  // ---------------- UI HANDLERS ----------------

  const handleToggleLive = () => setIsLive(!isLive)

  // ---------------- INITIAL LOADING ----------------

  if (loading && signals.length === 0) {

    return (

      <div className="min-h-screen bg-black flex flex-col items-center justify-center space-y-4">

        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>

        <p className="text-blue-500 font-mono animate-pulse">
          CONNECTING TO REALITY ENGINE...
        </p>

      </div>

    )

  }

  return (

    <DashboardLayout>

      <div className="min-h-screen bg-[#050505] text-white p-4 md:p-8 space-y-8">

        {/* HEADER */}

        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#0a0a0a] p-6 rounded-2xl border border-gray-800 shadow-2xl">

          <div>

            <h1 className="text-3xl font-black tracking-tighter bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
              DASHBOARD PRO
            </h1>

            <p className="text-gray-500 text-xs font-mono mt-1">

              {lastUpdated
                ? `LAST UPDATE: ${new Date(lastUpdated).toLocaleTimeString()}`
                : "INITIALIZING..."}

            </p>

          </div>

          <LiveControls
            isLive={isLive}
            lastUpdated={lastUpdated}
            onToggle={handleToggleLive}
          />

        </div>

        <div className="max-w-7xl mx-auto space-y-8">

          {/* STATS */}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {stats ? (

              <StatsCards stats={stats} />

            ) : (

              <div className="col-span-full h-32 border border-dashed border-gray-800 rounded-2xl flex items-center justify-center text-gray-600">
                Statistika yuklanmoqda...
              </div>

            )}

          </div>

          {/* SERVERS HEALTH */}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {servers.map((s) => (
              <ServerCard key={s.id} server={s} />
            ))}

          </div>

          {/* METRICS CHART */}

          <div className="bg-[#0a0a0a] border border-gray-800 rounded-2xl p-6 shadow-2xl">
            <MetricsChart agentId={1} />
          </div>

          {/* INCIDENT TIMELINE */}

          <IncidentTimeline agentId={1} />

          {/* SIGNALS */}

          <div className="bg-[#0a0a0a] border border-gray-800 rounded-2xl overflow-hidden shadow-2xl">

            <div className="px-6 py-4 border-b border-gray-800 flex justify-between items-center bg-[#0d0d0d]">

              <h2 className="text-lg font-semibold text-gray-300">
                Active Signals
              </h2>

              <div className="flex items-center gap-2">

                <span
                  className={`w-2 h-2 rounded-full ${
                    isLive ? "bg-emerald-500 animate-pulse" : "bg-gray-600"
                  }`}
                ></span>

                <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">
                  {isLive ? "Live Feed" : "Paused"}
                </span>

              </div>

            </div>

            {signals.length > 0 ? (

              <div className="overflow-x-auto">
                <SignalsTable signals={signals} />
              </div>

            ) : (

              <div className="py-24 text-center">

                <h3 className="text-gray-400 text-xl font-medium">
                  Signal topilmadi
                </h3>

              </div>

            )}

          </div>

        </div>

        {error && (

          <div className="fixed bottom-8 right-8 bg-red-500/10 border border-red-500/50 text-red-500 px-4 py-2 rounded-lg backdrop-blur-md text-sm animate-bounce">
            ⚠️ {error}
          </div>

        )}

      </div>

    </DashboardLayout>

  )

}