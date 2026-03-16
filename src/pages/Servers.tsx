import { useEffect, useState } from "react"
import { apiClient } from "../api/client"
import { Link } from "react-router-dom"
import DashboardLayout from "../layout/DashboardLayout"

type Server = {
  id: number
  name: string
  company: string
  status: "healthy" | "warning" | "critical"
  last_seen_at: string | null
}

export default function Servers() {

  const [servers, setServers] = useState<Server[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadServers = async () => {

    try {

      const res = await apiClient.get("/infra/servers/")

      setServers(res.data)
      setError(null)

    } catch (err) {

      console.error("Servers load error:", err)
      setError("Server list yuklanmadi")

    } finally {

      setLoading(false)

    }

  }

  useEffect(() => {

    loadServers()

    const interval = setInterval(loadServers, 5000)

    return () => clearInterval(interval)

  }, [])

  const statusColor = (status: Server["status"]) => {

    if (status === "healthy") return "text-emerald-400"
    if (status === "warning") return "text-yellow-400"

    return "text-red-400"

  }

  const formatTime = (value: string | null) => {

    if (!value) return "never"

    return new Date(value).toLocaleString()

  }

  if (loading) {

    return (

      <DashboardLayout>

        <div className="flex items-center justify-center h-[60vh]">

          <div className="animate-spin w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full"></div>

        </div>

      </DashboardLayout>

    )

  }

  if (error) {

    return (

      <DashboardLayout>

        <div className="flex items-center justify-center h-[60vh] text-red-500">

          {error}

        </div>

      </DashboardLayout>

    )

  }

  return (

    <DashboardLayout>

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-6 text-white">

        {/* HEADER */}

        <h1 className="text-2xl font-bold mb-6">
          Infrastructure Servers
        </h1>

        {/* SERVERS GRID */}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {servers.map((server) => (

            <Link
              key={server.id}
              to={`/servers/${server.id}`}
              className="block"
            >

              <div className="bg-[#0a0a0a] border border-gray-800 rounded-xl p-5 hover:border-blue-500 transition shadow-xl">

                <div className="flex justify-between items-start">

                  <div>

                    <p className="text-lg font-semibold">
                      {server.name}
                    </p>

                    <p className="text-sm text-gray-500">
                      {server.company}
                    </p>

                  </div>

                  <span className={`text-sm font-semibold ${statusColor(server.status)}`}>

                    {server.status === "healthy" && "🟢 healthy"}
                    {server.status === "warning" && "🟡 warning"}
                    {server.status === "critical" && "🔴 critical"}

                  </span>

                </div>

                <p className="text-xs text-gray-500 mt-4">

                  Last seen: {formatTime(server.last_seen_at)}

                </p>

              </div>

            </Link>

          ))}

        </div>

      </div>

    </DashboardLayout>

  )

}