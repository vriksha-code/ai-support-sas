
export default function AnalyticsStatCard({

    title,
    value,
    icon: Icon,
    description

}) {

    return (

        <div className="bg-white border
            border-slate-200 rounded-2xl p-5">

            <div className="flex items-center
                justify-between gap-3">

                <p className="text-sm font-medium
                    text-slate-500">

                    {title}

                </p>

                <div className="bg-indigo-50
                    text-indigo-600 p-3 rounded-xl">

                    <Icon size={22} />

                </div>

            </div>


            <h2 className="text-3xl font-bold
                text-slate-900 mt-4">

                {value ?? "—"}

            </h2>


            <p className="text-xs text-slate-500 mt-2">

                {description}

            </p>

        </div>

    );

}
