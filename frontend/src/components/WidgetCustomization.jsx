
import { Palette } from "lucide-react";


export default function WidgetCustomization({

    config,
    onChange,
    disabled

}) {

    const colors = [

        "#2563eb",
        "#4f46e5",
        "#7c3aed",
        "#16a34a",
        "#ea580c",
        "#0f172a",
        "#db2777",
        "#dc2626"

    ];


    return (

        <div className="bg-white border
            border-slate-200 rounded-2xl p-6">

            <div className="flex items-center gap-3">

                <div className="bg-indigo-100
                    text-indigo-600 p-3 rounded-xl">

                    <Palette size={23} />

                </div>

                <div>

                    <h2 className="text-lg font-bold">

                        Widget Customization

                    </h2>

                    <p className="text-sm text-slate-500">

                        Match your chatbot with your brand.

                    </p>

                </div>

            </div>


            <div className="mt-6 space-y-6">

                {/* Primary Color */}

                <div>

                    <label className="text-sm font-semibold">

                        Primary Color

                    </label>

                    <div className="flex flex-wrap
                        gap-3 mt-3">

                        {colors.map(color => (

                            <button

                                key={color}

                                type="button"

                                disabled={disabled}

                                aria-label={`Select ${color}`}

                                onClick={() =>
                                    onChange(
                                        "primaryColor",
                                        color
                                    )
                                }

                                style={{
                                    backgroundColor: color
                                }}

                                className={`w-9 h-9 rounded-full
                                    ${
                                        config.primaryColor === color
                                            ? "ring-2 ring-offset-2 ring-indigo-500"
                                            : ""
                                    }`}

                            />

                        ))}

                    </div>


                    <div className="flex items-center
                        gap-3 mt-4">

                        <input

                            type="color"

                            disabled={disabled}

                            value={config.primaryColor}

                            onChange={e =>
                                onChange(
                                    "primaryColor",
                                    e.target.value
                                )
                            }

                            className="w-12 h-10 cursor-pointer"

                        />

                        <span className="text-sm
                            font-mono text-slate-600">

                            {config.primaryColor}

                        </span>

                    </div>

                </div>


                {/* Welcome Message */}

                <div>

                    <label className="text-sm font-semibold">

                        Welcome Message

                    </label>

                    <textarea

                        value={config.welcomeMessage}

                        disabled={disabled}

                        maxLength={300}

                        rows={4}

                        onChange={e =>
                            onChange(
                                "welcomeMessage",
                                e.target.value
                            )
                        }

                        placeholder="Welcome! How can I help you?"

                        className="w-full border
                            border-slate-200 rounded-xl
                            p-3 mt-2 outline-none
                            focus:border-indigo-500"

                    />

                    <p className="text-xs text-slate-400
                        text-right mt-1">

                        {config.welcomeMessage.length}/300

                    </p>

                </div>


                {/* Widget Position */}

                <div>

                    <label className="text-sm font-semibold">

                        Widget Position

                    </label>

                    <div className="grid grid-cols-2
                        gap-3 mt-3">

                        {[
                            ["bottom-left", "Bottom Left"],
                            ["bottom-right", "Bottom Right"]
                        ].map(([value, label]) => (

                            <button

                                key={value}

                                type="button"

                                disabled={disabled}

                                onClick={() =>
                                    onChange("position", value)
                                }

                                className={`border rounded-xl p-3
                                    ${
                                        config.position === value
                                            ? "border-indigo-500 bg-indigo-50"
                                            : "border-slate-200"
                                    }`}

                            >

                                <div className="relative h-20
                                    bg-slate-100 border
                                    border-slate-200 rounded-lg">

                                    <div

                                        className={`absolute bottom-2
                                            w-6 h-6 rounded-full
                                            ${
                                                value === "bottom-left"
                                                    ? "left-2"
                                                    : "right-2"
                                            }`}

                                        style={{
                                            backgroundColor:
                                                config.primaryColor
                                        }}

                                    />

                                </div>

                                <p className="text-sm mt-2">

                                    {label}

                                </p>

                            </button>

                        ))}

                    </div>

                </div>

            </div>

        </div>

    );

}
