import { useEffect, useState } from "react"
import { useParams } from "react-router-dom"

import DashboardLayout from "../layout/DashboardLayout"

import { Server, Cpu } from "lucide-react"

import MetricsChart from "../components/dashboard/MetricsChart"
import { SignalsTable } from "../components/dashboard/SignalsTable"

import { apiClient } from "../api/client"

type ServerType = {
  id: number
  name: string
  company: string
  status: "healthy" | "warning" | "critical"
  last_seen_at: string | null
}

export default function ServerDetail() {

  const { id } = useParams()

  const [server, setServer] = useState<ServerType | null>(null)
  const [signals, setSignals] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  // ==========================================================
  // LOAD SERVER
  // ==========================================================

  const loadServer = async () => {

    try {

      const res = await apiClient.get(`/infra/servers/${id}/`)
      setServer(res.data)

    } catch (err) {

      console.error("Server load error:", err)

    }

  }

  // ==========================================================
  // LOAD SIGNALS
  // ==========================================================

  const loadSignals = async () => {

    try {

      const res = await apiClient.get(`/signals/?server=${id}`)
      setSignals(res.data?.results || [])

    } catch (err) {

      console.error("Signals load error:", err)

    }

  }

  // ==========================================================
  // INITIAL LOAD
  // ==========================================================

  useEffect(() => {

    let mounted = true

    const load = async () => {

      await loadServer()
      await loadSignals()

      if (mounted) setLoading(false)

    }

    load()

    const interval = setInterval(() => {

      loadServer()
      loadSignals()

    }, 5000)

    return () => {

      mounted = false
      clearInterval(interval)

    }

  }, [id])

  // ==========================================================
  // HELPERS
  // ==========================================================

  const statusColor = (status: string) => {

    if (status === "healthy") return "text-emerald-400"
    if (status === "warning") return "text-yellow-400"

    return "text-red-400"

  }

  const formatTime = (value: string | null) => {

    if (!value) return "never"

    return new Date(value).toLocaleString()

  }

  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {

    return (

      <DashboardLayout>

        <div className="flex items-center justify-center h-[60vh]">

          <div className="animate-spin w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full"></div>

        </div>

      </DashboardLayout>

    )

  }

  if (!server) {

    return (

      <DashboardLayout>

        <div className="flex items-center justify-center h-[60vh] text-red-500">

          Server not found

        </div>

      </DashboardLayout>

    )

  }

  // ==========================================================
  // PAGE
  // ==========================================================

  return (

    <DashboardLayout>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 space-y-8 text-white">

        {/* SERVER HEADER */}

        <div className="bg-[#0a0a0a] border border-gray-800 rounded-2xl p-6">

          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

            <div>

              <div className="flex items-center gap-2 mb-1">

                <Server className="text-blue-400" size={20} />

                <h1 className="text-2xl font-bold">

                  {server.name}

                </h1>

              </div>

              <p className="text-gray-500 text-sm">

                {server.company}

              </p>

              <p className="text-xs text-gray-500 mt-2">

                Last seen: {formatTime(server.last_seen_at)}

              </p>

            </div>

            <span className={`font-semibold ${statusColor(server.status)}`}>

              {server.status === "healthy" && "🟢 healthy"}
              {server.status === "warning" && "🟡 warning"}
              {server.status === "critical" && "🔴 critical"}

            </span>

          </div>

        </div>

        {/* METRICS */}

        <div className="bg-[#0a0a0a] border border-gray-800 rounded-2xl p-6">

          <div className="flex items-center gap-2 mb-4">

            <Cpu className="text-blue-400" />

            <h2 className="font-semibold">

              System Metrics

            </h2>

          </div>

          <MetricsChart agentId={Number(id)} />

        </div>

        {/* SIGNALS */}

        <div className="bg-[#0a0a0a] border border-gray-800 rounded-2xl overflow-hidden">

          <div className="px-6 py-4 border-b border-gray-800">

            <h2 className="text-lg font-semibold">

              Active Signals

            </h2>

          </div>

          {signals.length > 0 ? (

            <SignalsTable signals={signals} />

          ) : (

            <div className="py-16 text-center text-gray-500">

              No active signals

            </div>

          )}

        </div>

      </div>

    </DashboardLayout>

  )

}