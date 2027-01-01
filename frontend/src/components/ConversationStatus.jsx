
export default function ConversationStatus({ status }) {

    const statuses = {

        active: {
            label: "AI Handling",
            color: "bg-blue-50 text-blue-700"
        },

        waiting_for_agent: {
            label: "Waiting for Agent",
            color: "bg-amber-50 text-amber-700"
        },

        assigned: {
            label: "Agent Assigned",
            color: "bg-indigo-50 text-indigo-700"
        },

        closed: {
            label: "Resolved",
            color: "bg-green-50 text-green-700"
        }

    };

    const current = statuses[status] || {
        label: status || "Unknown",
        color: "bg-slate-100 text-slate-600"
    };

    return (

        <span className={`inline-flex items-center
            gap-1.5 px-2.5 py-1 rounded-full
            text-xs font-medium ${current.color}`}>

            <span className="w-1.5 h-1.5
                rounded-full bg-current" />

            {current.label}

        </span>

    );

}
