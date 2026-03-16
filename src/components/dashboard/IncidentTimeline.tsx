import { useEffect, useState } from "react"
import { apiClient } from "../../api/client"

type Incident = {
  incident_id: number
  status: string
  created_at: string
}

export default function IncidentTimeline({ agentId }: { agentId: number }) {

  const [incidents, setIncidents] = useState<Incident[]>([])
  const [loading, setLoading] = useState(true)

  const loadIncidents = async () => {

    try {

      const res = await apiClient.get(
        `/infra/metrics/${agentId}/incidents/`
      )

      setIncidents(res.data)

    } catch (err) {

      console.error("Incident load error:", err)

    } finally {

      setLoading(false)

    }

  }

  useEffect(() => {

    loadIncidents()

  }, [agentId])

  if (loading) {
    return (
      <div className="bg-black border border-gray-800 rounded-xl p-6 mt-6 text-gray-400">
        Loading incidents...
      </div>
    )
  }

  if (!incidents.length) {
    return (
      <div className="bg-black border border-gray-800 rounded-xl p-6 mt-6 text-gray-400">
        No incidents in last 24h
      </div>
    )
  }

  return (

    <div className="bg-black border border-gray-800 rounded-xl p-6 mt-6">

      <h2 className="text-white text-lg mb-4">
        Incident Timeline
      </h2>

      <div className="space-y-4">

        {incidents.map((i) => (

          <div
            key={i.incident_id}
            className="border-l-4 border-red-500 pl-4"
          >

            <p className="text-white font-medium">
              Incident #{i.incident_id}
            </p>

            <p className="text-gray-400 text-sm">
              {new Date(i.created_at).toLocaleString()}
            </p>

            <p className="text-red-400 text-sm">
              Status: {i.status}
            </p>

          </div>

        ))}

      </div>

    </div>

  )
}