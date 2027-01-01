
export default function AgentPerformanceTable({

    agents = []

}) {

    return (

        <div className="bg-white border
            border-slate-200 rounded-2xl overflow-hidden">

            <div className="p-5">

                <h2 className="text-lg font-bold">

                    Agent Performance

                </h2>

                <p className="text-sm text-slate-500 mt-1">

                    Performance for the selected chatbot
                    and date range

                </p>

            </div>


            <div className="overflow-x-auto">

                <table className="w-full text-sm
                    text-left whitespace-nowrap">

                    <thead className="bg-slate-50
                        text-slate-500">

                        <tr>

                            {[
                                "Agent",
                                "Status",
                                "Assigned",
                                "Resolved",
                                "Active",
                                "Resolution Rate"
                            ].map(heading => (

                                <th
                                    key={heading}
                                    className="px-5 py-4
                                        font-medium">

                                    {heading}

                                </th>

                            ))}

                        </tr>

                    </thead>


                    <tbody>

                        {agents.map(agent => (

                            <tr

                                key={agent.agentId}

                                className="border-t
                                    border-slate-100"

                            >

                                <td className="px-5 py-4">

                                    <div className="flex
                                        items-center gap-3">

                                        <div className="w-9 h-9
                                            rounded-full
                                            bg-indigo-100
                                            text-indigo-600
                                            flex items-center
                                            justify-center
                                            font-bold">

                                            {agent.name
                                                ?.charAt(0)
                                                .toUpperCase()}

                                        </div>

                                        <span className="font-medium">

                                            {agent.name}

                                        </span>

                                    </div>

                                </td>


                                <td className="px-5 py-4">

                                    <span className={`capitalize
                                        px-3 py-1 rounded-full
                                        text-xs ${
                                            agent.isActive === false

                                                ? "bg-red-100 text-red-700"

                                                : agent.availability === "online"

                                                    ? "bg-green-100 text-green-700"

                                                    : "bg-slate-100 text-slate-600"
                                        }`}>

                                        {agent.isActive === false

                                            ? "Inactive"

                                            : agent.availability}

                                    </span>

                                </td>


                                <td className="px-5 py-4">

                                    {agent.assigned}

                                </td>


                                <td className="px-5 py-4
                                    text-green-600 font-medium">

                                    {agent.resolved}

                                </td>


                                <td className="px-5 py-4">

                                    {agent.active}

                                </td>


                                <td className="px-5 py-4">

                                    {agent.resolutionRate == null

                                        ? "N/A"

                                        : (

                                            <div className="flex
                                                items-center gap-3">

                                                <div className="w-24
                                                    h-2 bg-slate-100
                                                    rounded-full
                                                    overflow-hidden">

                                                    <div

                                                        className="h-full
                                                            bg-indigo-500
                                                            rounded-full"

                                                        style={{

                                                            width:
                                                                `${agent.resolutionRate}%`

                                                        }}

                                                    />

                                                </div>

                                                {agent.resolutionRate}%

                                            </div>

                                        )}

                                </td>

                            </tr>

                        ))}


                        {agents.length === 0 && (

                            <tr>

                                <td
                                    colSpan={6}
                                    className="text-center
                                        text-slate-500 p-8">

                                    No agent performance data available.

                                </td>

                            </tr>

                        )}

                    </tbody>

                </table>

            </div>

        </div>

    );

}
