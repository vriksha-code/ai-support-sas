
import {

    ResponsiveContainer,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend

} from "recharts";


export default function ConversationTrendChart({
    data = []
}) {

    return (

        <div className="bg-white border
            border-slate-200 rounded-2xl p-5">

            <h2 className="text-lg font-bold">

                Conversation Trends

            </h2>

            <p className="text-sm text-slate-500 mt-1">

                Daily customer support activity (UTC)

            </p>


            <div className="h-[320px] mt-6">

                <ResponsiveContainer
                    width="100%"
                    height="100%">

                    <AreaChart data={data}>

                        <defs>

                            <linearGradient
                                id="conversationGradient"
                                x1="0"
                                y1="0"
                                x2="0"
                                y2="1">

                                <stop
                                    offset="5%"
                                    stopColor="#6366f1"
                                    stopOpacity={0.3}
                                />

                                <stop
                                    offset="95%"
                                    stopColor="#6366f1"
                                    stopOpacity={0}
                                />

                            </linearGradient>

                        </defs>


                        <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                        />

                        <XAxis
                            dataKey="date"
                            tickFormatter={date =>
                                date.slice(5)
                            }
                            fontSize={12}
                        />

                        <YAxis
                            allowDecimals={false}
                            fontSize={12}
                        />

                        <Tooltip />

                        <Legend />


                        <Area

                            type="monotone"

                            dataKey="total"

                            name="Total Conversations"

                            stroke="#6366f1"

                            fill="url(#conversationGradient)"

                            strokeWidth={2}

                        />


                        <Area

                            type="monotone"

                            dataKey="escalated"

                            name="Human Escalations"

                            stroke="#f59e0b"

                            fill="#fef3c7"

                            strokeWidth={2}

                        />

                    </AreaChart>

                </ResponsiveContainer>

            </div>

        </div>

    );

}
