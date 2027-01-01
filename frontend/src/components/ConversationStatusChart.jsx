
import {

    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Tooltip,
    Legend

} from "recharts";


export default function ConversationStatusChart({

    distribution = {}

}) {

    const data = [

        {
            name: "AI Handling",
            value: distribution.active || 0,
            color: "#3b82f6"
        },

        {
            name: "Waiting",
            value: distribution.waiting_for_agent || 0,
            color: "#f59e0b"
        },

        {
            name: "Agent Assigned",
            value: distribution.assigned || 0,
            color: "#8b5cf6"
        },

        {
            name: "Resolved",
            value: distribution.closed || 0,
            color: "#22c55e"
        }

    ];


    const total = data.reduce(

        (sum, item) => sum + item.value,

        0

    );


    return (

        <div className="bg-white border
            border-slate-200 rounded-2xl p-5">

            <h2 className="text-lg font-bold">

                Conversation Status

            </h2>

            <p className="text-sm text-slate-500 mt-1">

                Current status of selected conversations

            </p>


            <div className="h-[320px] mt-6">

                {total === 0 ? (

                    <div className="h-full flex
                        items-center justify-center
                        text-slate-500">

                        No conversation data available

                    </div>

                ) : (

                    <ResponsiveContainer
                        width="100%"
                        height="100%">

                        <PieChart>

                            <Pie

                                data={data}

                                dataKey="value"

                                nameKey="name"

                                innerRadius={65}

                                outerRadius={100}

                                paddingAngle={3}

                            >

                                {data.map(item => (

                                    <Cell

                                        key={item.name}

                                        fill={item.color}

                                    />

                                ))}

                            </Pie>

                            <Tooltip />

                            <Legend />

                        </PieChart>

                    </ResponsiveContainer>

                )}

            </div>

        </div>

    );

}
